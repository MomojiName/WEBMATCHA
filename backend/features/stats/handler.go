package stats

import (
	"net/http"
	"webmatcha/backend/shared"
)

type Handler struct {
	manager *StatsManager
}

func NewHandler(manager *StatsManager) *Handler {
	return &Handler{
		manager: manager,
	}
}

// GetStatsHandler returns current live bot stats
func (h *Handler) GetStatsHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		shared.Error(w, http.StatusMethodNotAllowed, "Method not allowed")
		return
	}
	stats := h.manager.GetCurrentStats()
	shared.Success(w, stats)
}

// GetChartHandler returns the 24-hour player count historical chart data
func (h *Handler) GetChartHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		shared.Error(w, http.StatusMethodNotAllowed, "Method not allowed")
		return
	}
	chartData := h.manager.GetChartData()
	shared.Success(w, chartData)
}
