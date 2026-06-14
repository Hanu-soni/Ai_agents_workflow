// Mock database for demonstration
const mockData = {
  clusters: {
    'k8s-prod-001': { 
      id: 'k8s-prod-001', 
      type: 'kubernetes', 
      status: 'running', 
      nodes: 5, 
      region: 'us-east-1',
      version: '1.28',
      cpu: '45%',
      memory: '62%'
    },
    'k8s-staging-002': { 
      id: 'k8s-staging-002', 
      type: 'kubernetes', 
      status: 'running', 
      nodes: 3, 
      region: 'us-west-2',
      version: '1.27',
      cpu: '23%',
      memory: '41%'
    },
    'db-postgres-main': { 
      id: 'db-postgres-main', 
      type: 'postgres', 
      status: 'running', 
      size: 'large',
      connections: 47,
      storage: '234GB / 500GB',
      region: 'us-east-1'
    },
    'db-redis-cache': { 
      id: 'db-redis-cache', 
      type: 'redis', 
      status: 'running', 
      size: 'medium',
      memory_usage: '3.2GB / 8GB',
      region: 'us-east-1'
    }
  },
  
  apps: {
    'api-backend': { 
      id: 'api-backend', 
      status: 'running', 
      instances: 3, 
      health: 'healthy',
      lastDeploy: '2026-01-26 14:32 UTC',
      version: 'v2.3.1'
    },
    'web-frontend': { 
      id: 'web-frontend', 
      status: 'running', 
      instances: 5, 
      health: 'healthy',
      lastDeploy: '2026-01-27 09:15 UTC',
      version: 'v1.8.4'
    },
    'worker-jobs': { 
      id: 'worker-jobs', 
      status: 'degraded', 
      instances: 2, 
      health: 'degraded',
      lastDeploy: '2026-01-25 18:20 UTC',
      version: 'v1.2.0',
      issue: 'High memory usage on 1 instance'
    }
  },
  
  tickets: {
    'TK-2001': { 
      id: 'TK-2001', 
      status: 'open', 
      priority: 'high',
      subject: 'Database connection timeout',
      created: '2026-01-27 10:30 UTC',
      assignee: 'Support Team'
    },
    'TK-2002': { 
      id: 'TK-2002', 
      status: 'in-progress', 
      priority: 'medium',
      subject: 'Increase K8s cluster capacity',
      created: '2026-01-26 15:45 UTC',
      assignee: 'DevOps Team'
    }
  },
  
  usage: {
    currentMonth: {
      kubernetes: { hours: 3600, cost: 360 },
      databases: { hours: 720, cost: 144 },
      apps: { hours: 2160, cost: 151.20 },
      bandwidth: { gb: 1250, cost: 112.50 },
      total: 767.70
    }
  },
  
  escalations: []
};

/**
 * Tool definitions for OpenAI function calling
 */
export const tools = [
  {
    type: "function",
    function: {
      name: "get_cluster_status",
      description: "Get the current status and metrics of a Kubernetes or database cluster",
      parameters: {
        type: "object",
        properties: {
          cluster_id: {
            type: "string",
            description: "The cluster ID (e.g., 'k8s-prod-001', 'db-postgres-main')"
          }
        },
        required: ["cluster_id"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "list_clusters",
      description: "List all Kubernetes and database clusters with their basic info",
      parameters: {
        type: "object",
        properties: {
          cluster_type: {
            type: "string",
            enum: ["kubernetes", "database", "all"],
            description: "Filter by cluster type (optional, defaults to 'all')"
          }
        }
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_app_status",
      description: "Get the current status and health of a deployed application",
      parameters: {
        type: "object",
        properties: {
          app_id: {
            type: "string",
            description: "The application ID (e.g., 'api-backend', 'web-frontend')"
          }
        },
        required: ["app_id"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "list_apps",
      description: "List all deployed applications with their current status",
      parameters: {
        type: "object",
        properties: {}
      }
    }
  },
  {
    type: "function",
    function: {
      name: "restart_app",
      description: "Restart a deployed application (rolling restart with zero downtime)",
      parameters: {
        type: "object",
        properties: {
          app_id: {
            type: "string",
            description: "The application ID to restart"
          }
        },
        required: ["app_id"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "scale_app",
      description: "Scale an application to a specific number of instances",
      parameters: {
        type: "object",
        properties: {
          app_id: {
            type: "string",
            description: "The application ID to scale"
          },
          instances: {
            type: "number",
            description: "Target number of instances (1-20)"
          }
        },
        required: ["app_id", "instances"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_ticket_status",
      description: "Get the status and details of a support ticket",
      parameters: {
        type: "object",
        properties: {
          ticket_id: {
            type: "string",
            description: "The ticket ID (e.g., 'TK-2001')"
          }
        },
        required: ["ticket_id"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "create_ticket",
      description: "Create a new support ticket",
      parameters: {
        type: "object",
        properties: {
          subject: {
            type: "string",
            description: "Brief subject/title of the issue"
          },
          description: {
            type: "string",
            description: "Detailed description of the issue"
          },
          priority: {
            type: "string",
            enum: ["low", "medium", "high", "critical"],
            description: "Priority level of the ticket"
          }
        },
        required: ["subject", "description", "priority"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "escalate_to_human",
      description: "Escalate the conversation to a human support agent. Use this when: user is frustrated/angry, issue is too complex for automated support, security/compliance concerns, billing disputes, account deletion requests, or when explicitly requested by user",
      parameters: {
        type: "object",
        properties: {
          reason: {
            type: "string",
            enum: ["user_frustrated", "complex_issue", "security_concern", "billing_dispute", "explicit_request", "account_management", "critical_outage", "other"],
            description: "Reason for escalation"
          },
          summary: {
            type: "string",
            description: "Brief summary of the conversation and issue (2-3 sentences)"
          },
          urgency: {
            type: "string",
            enum: ["low", "medium", "high", "critical"],
            description: "Urgency level of escalation"
          }
        },
        required: ["reason", "summary", "urgency"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_billing_info",
      description: "Get current month's billing information and usage breakdown",
      parameters: {
        type: "object",
        properties: {}
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_logs",
      description: "Get recent logs from an application or cluster",
      parameters: {
        type: "object",
        properties: {
          resource_id: {
            type: "string",
            description: "The application or cluster ID"
          },
          lines: {
            type: "number",
            description: "Number of log lines to retrieve (default: 50, max: 1000)"
          }
        },
        required: ["resource_id"]
      }
    }
  }
];

/**
 * Tool execution functions
 */
export function executeFunction(functionName, args) {
  console.log(`🔧 Executing function: ${functionName} with args:`, args);
  
  switch (functionName) {
    case 'get_cluster_status':
      return getClusterStatus(args.cluster_id);
      
    case 'list_clusters':
      return listClusters(args.cluster_type || 'all');
      
    case 'get_app_status':
      return getAppStatus(args.app_id);
      
    case 'list_apps':
      return listApps();
      
    case 'restart_app':
      return restartApp(args.app_id);
      
    case 'scale_app':
      return scaleApp(args.app_id, args.instances);
      
    case 'get_ticket_status':
      return getTicketStatus(args.ticket_id);
      
    case 'create_ticket':
      return createTicket(args.subject, args.description, args.priority);
      
    case 'escalate_to_human':
      return escalateToHuman(args.reason, args.summary, args.urgency);
      
    case 'get_billing_info':
      return getBillingInfo();
      
    case 'get_logs':
      return getLogs(args.resource_id, args.lines || 50);
      
    default:
      return { error: `Unknown function: ${functionName}` };
  }
}

// Implementation functions
function getClusterStatus(clusterId) {
  const cluster = mockData.clusters[clusterId];
  if (!cluster) {
    return { error: `Cluster '${clusterId}' not found` };
  }
  return { success: true, data: cluster };
}

function listClusters(type) {
  const clusters = Object.values(mockData.clusters);
  if (type === 'kubernetes') {
    return { success: true, data: clusters.filter(c => c.type === 'kubernetes') };
  } else if (type === 'database') {
    return { success: true, data: clusters.filter(c => c.type !== 'kubernetes') };
  }
  return { success: true, data: clusters };
}

function getAppStatus(appId) {
  const app = mockData.apps[appId];
  if (!app) {
    return { error: `Application '${appId}' not found` };
  }
  return { success: true, data: app };
}

function listApps() {
  return { success: true, data: Object.values(mockData.apps) };
}

function restartApp(appId) {
  const app = mockData.apps[appId];
  if (!app) {
    return { error: `Application '${appId}' not found` };
  }
  return { 
    success: true, 
    message: `Rolling restart initiated for '${appId}'. Instances will restart one at a time with zero downtime.`,
    estimated_time: '2-5 minutes'
  };
}

function scaleApp(appId, instances) {
  const app = mockData.apps[appId];
  if (!app) {
    return { error: `Application '${appId}' not found` };
  }
  if (instances < 1 || instances > 20) {
    return { error: 'Instances must be between 1 and 20' };
  }
  
  const oldInstances = app.instances;
  app.instances = instances;
  
  return { 
    success: true, 
    message: `Scaled '${appId}' from ${oldInstances} to ${instances} instances`,
    status: instances > oldInstances ? 'scaling up' : 'scaling down'
  };
}

function getTicketStatus(ticketId) {
  const ticket = mockData.tickets[ticketId];
  if (!ticket) {
    return { error: `Ticket '${ticketId}' not found` };
  }
  return { success: true, data: ticket };
}

function createTicket(subject, description, priority) {
  const ticketId = `TK-${2000 + Object.keys(mockData.tickets).length + 1}`;
  const ticket = {
    id: ticketId,
    status: 'open',
    priority,
    subject,
    description,
    created: new Date().toISOString(),
    assignee: 'Support Team'
  };
  
  mockData.tickets[ticketId] = ticket;
  
  return { 
    success: true, 
    message: `Ticket created successfully`,
    ticket_id: ticketId,
    data: ticket
  };
}

function getBillingInfo() {
  return { 
    success: true, 
    data: {
      period: 'January 2026',
      breakdown: mockData.usage.currentMonth,
      next_billing_date: '2026-02-01',
      payment_method: 'Credit Card ending in 4242'
    }
  };
}

function getLogs(resourceId, lines) {
  const resource = mockData.clusters[resourceId] || mockData.apps[resourceId];
  if (!resource) {
    return { error: `Resource '${resourceId}' not found` };
  }
  
  // Mock log entries
  const logEntries = [
    `[2026-01-27 12:45:32] INFO: Service started successfully`,
    `[2026-01-27 12:46:15] INFO: Database connection established`,
    `[2026-01-27 12:47:03] INFO: Health check passed`,
    `[2026-01-27 12:48:21] WARN: High memory usage detected (78%)`,
    `[2026-01-27 12:49:10] INFO: Processing request from 192.168.1.100`,
    `[2026-01-27 12:50:05] INFO: Request completed in 145ms`,
  ];
  
  return { 
    success: true, 
    resource_id: resourceId,
    lines_returned: Math.min(lines, logEntries.length),
    logs: logEntries.slice(0, lines)
  };
}

function escalateToHuman(reason, summary, urgency) {
  const escalationId = `ESC-${3000 + mockData.escalations.length + 1}`;
  const escalation = {
    id: escalationId,
    reason,
    summary,
    urgency,
    status: 'pending_agent_assignment',
    created: new Date().toISOString(),
    estimated_wait_time: urgency === 'critical' ? '< 5 minutes' : 
                        urgency === 'high' ? '< 15 minutes' : 
                        urgency === 'medium' ? '< 30 minutes' : '< 2 hours'
  };
  
  mockData.escalations.push(escalation);
  
  console.log(`⚠️  ESCALATION TRIGGERED: ${escalationId} - ${reason} (${urgency})`);
  
  return { 
    success: true, 
    escalated: true,
    message: `Your conversation has been escalated to a human support agent`,
    escalation_id: escalationId,
    estimated_wait_time: escalation.estimated_wait_time,
    next_steps: 'A support agent will join this conversation shortly. Please stay connected.',
    data: escalation
  };
}
