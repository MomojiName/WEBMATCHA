package nodes

import (
	"net/http"
	"webmatcha/backend/shared"
)

type Handler struct {
	manager *NodesManager
}

func NewHandler(manager *NodesManager) *Handler {
	return &Handler{
		manager: manager,
	}
}

// GetNodesHandler returns status details of all server nodes
func (h *Handler) GetNodesHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		shared.Error(w, http.StatusMethodNotAllowed, "Method not allowed")
		return
	}
	statuses := h.manager.GetNodesStatus()
	shared.Success(w, statuses)
}
