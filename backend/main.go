package main

import (
	"log"
	"net/http"
	"time"

	"webmatcha/backend/features/commands"
	"webmatcha/backend/features/nodes"
	"webmatcha/backend/features/stats"
)

// loggerMiddleware logs details of each incoming API request
func loggerMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		next.ServeHTTP(w, r)
		log.Printf("%s %s %s", r.Method, r.RequestURI, time.Since(start))
	})
}

// corsMiddleware handles basic CORS configuration (good fallback if accessed directly)
func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusOK)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func main() {
	// Initialize managers
	statsManager := stats.NewStatsManager()
	nodesManager := nodes.NewNodesManager()

	// Initialize handlers
	statsHandler := stats.NewHandler(statsManager)
	nodesHandler := nodes.NewHandler(nodesManager)
	commandsHandler := commands.NewHandler()

	mux := http.NewServeMux()

	// API Routes
	mux.HandleFunc("/api/stats", statsHandler.GetStatsHandler)
	mux.HandleFunc("/api/stats/chart", statsHandler.GetChartHandler)
	mux.HandleFunc("/api/nodes", nodesHandler.GetNodesHandler)
	mux.HandleFunc("/api/commands", commandsHandler.GetCommandsHandler)

	// Build handler chain
	handlerChain := corsMiddleware(loggerMiddleware(mux))

	port := ":8081"
	log.Printf("Starting Backend API Server on http://localhost%s ...", port)
	if err := http.ListenAndServe(port, handlerChain); err != nil {
		log.Fatalf("Backend server failed to start: %v", err)
	}
}
