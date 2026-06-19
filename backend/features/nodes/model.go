package nodes

// KumaServer represents a main server status
type KumaServer struct {
	Name       string `json:"name"`
	Online     bool   `json:"online"`
	StatusText string `json:"status_text"`
}

// VPSNode represents status information for a single KumaVPS Node
type VPSNode struct {
	Name       string `json:"name"`
	Cpu        string `json:"cpu"`
	StatusText string `json:"status_text"`
	StatusType string `json:"status_type"` // danger, warning, success
}

// NodesResponse wraps both Kuma Servers and KumaVPS Nodes lists
type NodesResponse struct {
	KumaServers []KumaServer `json:"kuma_servers"`
	VPSNodes    []VPSNode    `json:"vps_nodes"`
}

// NodesManager holds node statuses and outputs details
type NodesManager struct{}

func NewNodesManager() *NodesManager {
	return &NodesManager{}
}

// GetNodesStatus returns Kuma Servers and KumaVPS nodes matching screenshots
func (m *NodesManager) GetNodesStatus() NodesResponse {
	return NodesResponse{
		KumaServers: []KumaServer{
			{Name: "NL", Online: true, StatusText: "ออนไลน์"},
			{Name: "Akiyama", Online: true, StatusText: "ออนไลน์"},
			{Name: "Harumi", Online: true, StatusText: "ออนไลน์"},
			{Name: "GH", Online: true, StatusText: "ออนไลน์"},
		},
		VPSNodes: []VPSNode{
			{
				Name:       "KumaVPS Node 1",
				Cpu:        "CPU : E5-2690 V2",
				StatusText: "เต็ม",
				StatusType: "danger",
			},
			{
				Name:       "KumaVPS Node 2",
				Cpu:        "CPU : E5-2690 V2",
				StatusText: "ใกล้เต็ม",
				StatusType: "warning",
			},
			{
				Name:       "KumaVPS Node 3",
				Cpu:        "CPU : E5-2690 V2",
				StatusText: "ใกล้เต็ม",
				StatusType: "warning",
			},
			{
				Name:       "KumaVPS Node 4",
				Cpu:        "CPU : E5-2690 V2",
				StatusText: "ใกล้เต็ม",
				StatusType: "warning",
			},
			{
				Name:       "KumaVPS Node 5",
				Cpu:        "CPU : E5-2690 V2",
				StatusText: "ใกล้เต็ม",
				StatusType: "warning",
			},
			{
				Name:       "KumaVPS Node 6",
				Cpu:        "CPU : E5-2687W V4",
				StatusText: "ว่าง",
				StatusType: "success",
			},
			{
				Name:       "KumaVPS Node 7",
				Cpu:        "CPU : E5-2687W V4",
				StatusText: "ว่าง",
				StatusType: "success",
			},
			{
				Name:       "KumaVPS Node 8",
				Cpu:        "CPU : E5-2687W V4",
				StatusText: "ว่าง",
				StatusType: "success",
			},
		},
	}
}
