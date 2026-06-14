// Knowledge Base for Cloud Services Support

const knowledgeBase = [
  // Kubernetes Service
  {
    id: "k8s-001",
    category: "kubernetes",
    title: "Kubernetes Cluster Overview",
    keywords: ["kubernetes", "k8s", "cluster", "container", "orchestration", "pods", "nodes"],
    content: `Our Kubernetes service provides fully managed Kubernetes clusters with:
- Auto-scaling capabilities (horizontal and vertical pod autoscaling)
- High availability with multi-zone deployment
- Integrated monitoring and logging
- Automatic security patches and updates
- Load balancing and ingress controllers
- Support for Kubernetes versions 1.26, 1.27, and 1.28
- 99.9% uptime SLA`
  },
  {
    id: "k8s-002",
    category: "kubernetes",
    title: "Kubernetes Pricing",
    keywords: ["kubernetes", "k8s", "pricing", "cost", "billing", "price"],
    content: `Kubernetes cluster pricing:
- Control plane: $0.10 per hour per cluster
- Worker nodes: Based on instance type (starting at $0.05/hour for small instances)
- Storage: $0.10 per GB per month for persistent volumes
- Data transfer: $0.09 per GB for outbound traffic
- No charge for internal cluster communication`
  },
  {
    id: "k8s-003",
    category: "kubernetes",
    title: "Kubernetes Troubleshooting",
    keywords: ["kubernetes", "k8s", "error", "issue", "problem", "troubleshoot", "pod", "crash", "not working", "failed"],
    content: `Common Kubernetes issues and solutions:
- Pods not starting: Check resource limits, image availability, and pod logs
- Network connectivity: Verify network policies and service configurations
- Persistent volume issues: Ensure storage class is available and PVC is bound
- High resource usage: Review resource requests/limits and consider scaling
- Image pull errors: Verify image registry credentials and image name
- For detailed logs, use: kubectl logs <pod-name> -n <namespace>`
  },
  
  // Database Clusters
  {
    id: "db-001",
    category: "database",
    title: "Database Cluster Overview",
    keywords: ["database", "db", "cluster", "mysql", "postgres", "postgresql", "mongodb", "redis"],
    content: `Our managed database clusters support:
- PostgreSQL (versions 13, 14, 15, 16)
- MySQL (versions 5.7, 8.0)
- MongoDB (versions 5.0, 6.0, 7.0)
- Redis (versions 6.2, 7.0)
Features:
- Automated backups (daily, with 30-day retention)
- Point-in-time recovery
- High availability with automatic failover
- Read replicas for scaling
- Automated security patches
- Encryption at rest and in transit
- 99.95% uptime SLA`
  },
  {
    id: "db-002",
    category: "database",
    title: "Database Backup and Recovery",
    keywords: ["database", "db", "backup", "restore", "recovery", "snapshot", "export"],
    content: `Database backup options:
- Automated daily backups at 2 AM UTC
- Manual backups available anytime via dashboard or API
- Backup retention: 30 days for automated, custom for manual
- Point-in-time recovery available for last 7 days
- Restore process: Create new cluster from backup or restore to existing
- Export options: SQL dump, CSV, or binary format
- Backup encryption: AES-256 encryption for all backups`
  },
  {
    id: "db-003",
    category: "database",
    title: "Database Performance Optimization",
    keywords: ["database", "db", "slow", "performance", "optimization", "query", "latency", "speed"],
    content: `Database performance best practices:
- Enable query performance insights in dashboard
- Add appropriate indexes for frequently queried columns
- Use connection pooling (recommended: 10-20 connections per app instance)
- Enable read replicas for read-heavy workloads
- Monitor slow query logs (queries > 1 second)
- Consider upgrading instance size if CPU > 80% consistently
- Use caching layers (Redis) for frequently accessed data
- Optimize queries using EXPLAIN plans`
  },
  {
    id: "db-004",
    category: "database",
    title: "Database Pricing",
    keywords: ["database", "db", "pricing", "cost", "billing", "price"],
    content: `Database cluster pricing:
- Small (2GB RAM, 1 vCPU): $0.04 per hour
- Medium (4GB RAM, 2 vCPU): $0.08 per hour
- Large (8GB RAM, 4 vCPU): $0.16 per hour
- Extra Large (16GB RAM, 8 vCPU): $0.32 per hour
- Storage: $0.10 per GB per month
- Backup storage: First 100GB free, then $0.05 per GB per month
- Read replicas: Same price as primary instance`
  },
  
  // App Deploy Service
  {
    id: "app-001",
    category: "app-deploy",
    title: "App Deploy Service Overview",
    keywords: ["app", "deploy", "deployment", "application", "hosting", "web", "service"],
    content: `Our App Deploy service provides:
- One-click deployment from Git repositories (GitHub, GitLab, Bitbucket)
- Support for multiple frameworks: Node.js, Python, Go, Ruby, PHP, Java
- Automatic SSL certificates via Let's Encrypt
- Custom domain support
- Environment variable management
- Auto-deploy on git push
- Rollback to previous versions
- Built-in CI/CD pipeline
- Horizontal scaling (1-20 instances)
- 99.9% uptime SLA`
  },
  {
    id: "app-002",
    category: "app-deploy",
    title: "App Deploy Troubleshooting",
    keywords: ["app", "deploy", "error", "failed", "not working", "issue", "problem", "build", "crash"],
    content: `Common deployment issues:
- Build failures: Check build logs for dependency errors or compilation issues
- Runtime errors: Review application logs in the dashboard
- Environment variables: Ensure all required env vars are set
- Port binding: App must listen on PORT environment variable (default: 8080)
- Memory issues: Increase instance size if OOM errors occur
- Slow builds: Enable build caching in settings
- Domain issues: Verify DNS records are properly configured (A/CNAME)
- SSL errors: Certificate generation takes 1-5 minutes after domain verification`
  },
  {
    id: "app-003",
    category: "app-deploy",
    title: "App Deploy Scaling",
    keywords: ["app", "deploy", "scale", "scaling", "instances", "auto-scale", "performance", "traffic"],
    content: `Scaling options:
- Manual scaling: Adjust instance count in dashboard (1-20 instances)
- Auto-scaling: Based on CPU (scale up at 70%, scale down at 30%)
- Horizontal scaling: Multiple instances behind load balancer
- Zero-downtime deployments: Rolling updates across instances
- Health checks: Automatic instance restart if health check fails
- Instance sizes: Small (512MB), Medium (1GB), Large (2GB), XL (4GB)
- Load balancing: Automatic with sticky sessions support`
  },
  {
    id: "app-004",
    category: "app-deploy",
    title: "App Deploy Pricing",
    keywords: ["app", "deploy", "pricing", "cost", "billing", "price"],
    content: `App deployment pricing:
- Small instance (512MB RAM): $0.007 per hour ($5/month)
- Medium instance (1GB RAM): $0.014 per hour ($10/month)
- Large instance (2GB RAM): $0.028 per hour ($20/month)
- XL instance (4GB RAM): $0.056 per hour ($40/month)
- Bandwidth: 100GB included per month, $0.01 per GB after
- Build minutes: 500 minutes/month included, $0.01 per minute after
- Custom domains: Free (unlimited)
- SSL certificates: Free (Let's Encrypt)`
  },
  
  // General/Account
  {
    id: "gen-001",
    category: "general",
    title: "Account and Billing",
    keywords: ["account", "billing", "payment", "invoice", "credit card", "subscription", "cancel"],
    content: `Account and billing information:
- Billing cycle: Monthly, charged on the 1st of each month
- Payment methods: Credit card, debit card, PayPal
- Invoices: Available in dashboard under Billing > Invoices
- Usage reports: Real-time usage tracking in dashboard
- Spending limits: Set custom alerts and hard limits
- Refunds: Pro-rated for service cancellations
- Free trial: 14 days with $100 credit for new users
- Support: Email support included, priority support available with enterprise plan`
  },
  {
    id: "gen-002",
    category: "general",
    title: "API and CLI Access",
    keywords: ["api", "cli", "command", "access", "token", "authentication", "sdk"],
    content: `Programmatic access:
- REST API: Full-featured API at api.ourplatform.com
- CLI tool: Install via npm: npm install -g our-cloud-cli
- Authentication: API tokens (generate in dashboard under Settings > API)
- SDKs available: JavaScript, Python, Go, Ruby
- Rate limits: 1000 requests per hour for standard accounts
- Webhook support: Configure webhooks for deployment events
- API documentation: docs.ourplatform.com/api
- CLI documentation: Run 'our-cloud --help' for commands`
  },
  {
    id: "gen-003",
    category: "general",
    title: "Security and Compliance",
    keywords: ["security", "compliance", "encryption", "ssl", "certificate", "audit", "gdpr", "soc2"],
    content: `Security features and compliance:
- Encryption: TLS 1.3 for data in transit, AES-256 for data at rest
- Compliance: SOC 2 Type II, GDPR, HIPAA (available on enterprise)
- DDoS protection: Built-in protection up to 10 Gbps
- Firewall: Configurable IP whitelisting
- Two-factor authentication: Supported for all accounts
- Audit logs: 90-day retention of all account activities
- Vulnerability scanning: Weekly automated scans
- Security patches: Automatic application within 24 hours of release`
  }
];

/**
 * Search knowledge base using keyword matching
 * @param {string} query - User's question
 * @param {number} maxResults - Maximum number of results to return
 * @returns {Array} - Relevant KB articles
 */
export function searchKnowledgeBase(query, maxResults = 3) {
  const queryLower = query.toLowerCase();
  const queryWords = queryLower.split(/\s+/).filter(word => word.length > 2);
  console.log(queryWords,"+++++++++++++++");
  
  // Score each article based on keyword matches
  const scoredArticles = knowledgeBase.map(article => {
    let score = 0;
    
    // Check keywords
    article.keywords.forEach(keyword => {
      if (queryLower.includes(keyword.toLowerCase())) {
        score += 10;
      }
    });

    console.log(score,"score+++++++++++++++");
    
    // Check individual query words in keywords
    queryWords.forEach(word => {
      article.keywords.forEach(keyword => {
        if (keyword.toLowerCase().includes(word)) {
          score += 5;
        }
      });
      
      // Check in title
      if (article.title.toLowerCase().includes(word)) {
        score += 3;
      }
      
      // Check in content
      if (article.content.toLowerCase().includes(word)) {
        score += 1;
      }
    });
    
    return { ...article, score };
  });
  
  // Sort by score and return top results
  return scoredArticles
    .filter(article => article.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults);
}

/**
 * Get all categories
 */
export function getCategories() {
  return [...new Set(knowledgeBase.map(article => article.category))];
}

/**
 * Get articles by category
 */
export function getArticlesByCategory(category) {
  return knowledgeBase.filter(article => article.category === category);
}

export default knowledgeBase;
