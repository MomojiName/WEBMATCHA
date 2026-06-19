package main

import (
	"crypto/rand"
	"crypto/rsa"
	"crypto/x509"
	"crypto/x509/pkix"
	"encoding/pem"
	"fmt"
	"log"
	"math/big"
	"net/http"
	"net/http/httputil"
	"net/url"
	"os"
	"time"
)

// generateCertIfNeeded checks if cert.pem and key.pem exist; if not, generates them.
func generateCertIfNeeded(certFile, keyFile string) error {
	_, errCert := os.Stat(certFile)
	_, errKey := os.Stat(keyFile)
	if errCert == nil && errKey == nil {
		return nil // Files already exist
	}

	log.Printf("Generating self-signed SSL certificate for local domain...")

	priv, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		return err
	}

	notBefore := time.Now()
	notAfter := notBefore.Add(365 * 24 * time.Hour) // 1 year validity

	serialNumberLimit := new(big.Int).Lsh(big.NewInt(1), 128)
	serialNumber, err := rand.Int(rand.Reader, serialNumberLimit)
	if err != nil {
		return err
	}

	template := x509.Certificate{
		SerialNumber: serialNumber,
		Subject: pkix.Name{
			Organization: []string{"MatchaV2 Local Dev"},
			CommonName:   "Bot-MatchaV2.com",
		},
		NotBefore:             notBefore,
		NotAfter:              notAfter,
		KeyUsage:              x509.KeyUsageKeyEncipherment | x509.KeyUsageDigitalSignature,
		ExtKeyUsage:           []x509.ExtKeyUsage{x509.ExtKeyUsageServerAuth},
		BasicConstraintsValid: true,
	}

	template.DNSNames = []string{"Bot-MatchaV2.com", "localhost"}

	derBytes, err := x509.CreateCertificate(rand.Reader, &template, &template, &priv.PublicKey, priv)
	if err != nil {
		return err
	}

	// Write Certificate
	certOut, err := os.Create(certFile)
	if err != nil {
		return err
	}
	defer certOut.Close()
	if err := pem.Encode(certOut, &pem.Block{Type: "CERTIFICATE", Bytes: derBytes}); err != nil {
		return err
	}

	// Write Private Key
	keyOut, err := os.OpenFile(keyFile, os.O_WRONLY|os.O_CREATE|os.O_TRUNC, 0600)
	if err != nil {
		return err
	}
	defer keyOut.Close()
	privBytes, err := x509.MarshalPKCS8PrivateKey(priv)
	if err != nil {
		return err
	}
	if err := pem.Encode(keyOut, &pem.Block{Type: "PRIVATE KEY", Bytes: privBytes}); err != nil {
		return err
	}

	log.Printf("SSL Certificate successfully generated.")
	return nil
}

func main() {
	// Parse backend server endpoint
	backendURL, err := url.Parse("http://localhost:8081")
	if err != nil {
		log.Fatalf("Failed to parse backend API URL: %v", err)
	}

	// Create reverse proxy handler
	proxy := httputil.NewSingleHostReverseProxy(backendURL)

	// Create file server to serve frontend static content
	fs := http.FileServer(http.Dir("../frontend"))

	// Create routing multiplexer
	mux := http.NewServeMux()

	// Route all API requests through proxy to backend
	mux.HandleFunc("/api/", func(w http.ResponseWriter, r *http.Request) {
		log.Printf("[Proxy API] %s %s", r.Method, r.URL.Path)
		proxy.ServeHTTP(w, r)
	})

	// Serve static files with no-cache headers for development
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/favicon.ico" {
			log.Printf("[Proxy Web] %s %s", r.Method, r.URL.Path)
		}
		
		// Disable caching
		w.Header().Set("Cache-Control", "no-cache, no-store, must-revalidate")
		w.Header().Set("Pragma", "no-cache")
		w.Header().Set("Expires", "0")
		
		fs.ServeHTTP(w, r)
	})

	// Request tracking logger
	logger := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		mux.ServeHTTP(w, r)
		if r.URL.Path != "/favicon.ico" {
			log.Printf("[Gateway Log] %s %s finished in %v", r.Method, r.URL.Path, time.Since(start))
		}
	})

	// Generate certificates if needed
	certFile := "cert.pem"
	keyFile := "key.pem"
	if err := generateCertIfNeeded(certFile, keyFile); err != nil {
		log.Fatalf("Failed to generate local SSL certificates: %v", err)
	}

	// 1. Start HTTP redirect server on port 80 (with fallback to 8080)
	httpPort := ":80"
	redirectMux := http.NewServeMux()
	redirectMux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		// Strip port if exists in r.Host to avoid double porting on redirect
		hostWithoutPort := r.Host
		if r.Host == "Bot-MatchaV2.com:8080" {
			hostWithoutPort = "Bot-MatchaV2.com"
		}
		target := fmt.Sprintf("https://%s%s", hostWithoutPort, r.URL.Path)
		if r.URL.RawQuery != "" {
			target += "?" + r.URL.RawQuery
		}
		log.Printf("[Redirect] Redirecting HTTP request to secure %s", target)
		http.Redirect(w, r, target, http.StatusMovedPermanently)
	})

	go func() {
		log.Printf("Starting HTTP Redirect server on port 80...")
		if err := http.ListenAndServe(httpPort, redirectMux); err != nil {
			log.Printf("Warning: HTTP redirect on port 80 failed (requires Admin permissions or port is in use).")
			log.Printf("Starting HTTP redirect fallback server on port 8080...")
			httpPort = ":8080"
			if errFallback := http.ListenAndServe(httpPort, redirectMux); errFallback != nil {
				log.Printf("Warning: HTTP fallback redirect on port 8080 also failed: %v", errFallback)
			}
		}
	}()

	// Start a direct HTTP server on 8082 for Cloudflared tunnel
	go func() {
		log.Printf("Starting direct HTTP server on port 8082 for Cloudflared...")
		if err := http.ListenAndServe(":8082", logger); err != nil {
			log.Printf("Warning: Could not start direct HTTP server on 8082: %v", err)
		}
	}()

	// 2. Start HTTPS server on port 443 (with fallback to 8443)
	httpsPort := ":443"
	log.Printf("Gateway attempting to run HTTPS at https://Bot-MatchaV2.com%s...", httpsPort)
	
	errHTTPS := http.ListenAndServeTLS(httpsPort, certFile, keyFile, logger)
	if errHTTPS != nil {
		log.Printf("Warning: Could not bind HTTPS to port 443 (requires Admin permissions or port is in use).")
		log.Printf("Falling back to HTTPS port 8443...")
		httpsPort = ":8443"
		log.Printf("Gateway running HTTPS at https://Bot-MatchaV2.com%s", httpsPort)
		if errFallback := http.ListenAndServeTLS(httpsPort, certFile, keyFile, logger); errFallback != nil {
			log.Fatalf("Gateway HTTPS server failed: %v", errFallback)
		}
	}
}
