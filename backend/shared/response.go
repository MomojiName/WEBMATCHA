package shared

import (
	"encoding/json"
	"net/http"
)

// Response represents a standard JSON response envelope
type Response struct {
	Success bool        `json:"success"`
	Data    interface{} `json:"data,omitempty"`
	Error   string      `json:"error,omitempty"`
}

// JSON writes a JSON response with status code
func JSON(w http.ResponseWriter, status int, success bool, data interface{}, errMsg string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)

	resp := Response{
		Success: success,
		Data:    data,
		Error:   errMsg,
	}

	json.NewEncoder(w).Encode(resp)
}

// Success writes a successful JSON response
func Success(w http.ResponseWriter, data interface{}) {
	JSON(w, http.StatusOK, true, data, "")
}

// Error writes an error JSON response
func Error(w http.ResponseWriter, status int, errMsg string) {
	JSON(w, status, false, nil, errMsg)
}
