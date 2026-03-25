// Run with: node scripts/seed-courses.js
const { Pool } = require('pg');
require('dotenv').config({ path: '.env.local' });
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// ─── MFT ────────────────────────────────────────────────────────────────────
const MFT_DOCUMENTS = [
  {
    _id: 'doc-mft-1', title: 'Introduction to Managed File Transfer',
    description: 'Overview of MFT concepts, architecture, and use cases.',
    content: `Managed File Transfer (MFT) is a technology platform that allows organizations to reliably exchange data between systems and people in a secure, compliant manner.

Key Concepts:
- MFT vs FTP/SFTP: MFT provides centralized management, audit trails, encryption, and automation that basic file transfer protocols lack.
- Core Components: MFT Server, MFT Client, Transfer Agents, Dashboard/Monitor
- Protocols Supported: SFTP, FTPS, HTTPS, AS2, PeSIT

Why MFT?
Organizations use MFT to:
1. Meet compliance requirements (GDPR, HIPAA, PCI-DSS)
2. Automate file-based business processes
3. Gain visibility into all file transfers
4. Ensure data integrity and non-repudiation
5. Reduce manual errors in file handling

Architecture Overview:
The MFT platform typically consists of:
- A central server that manages all transfers
- Agents deployed on remote systems
- A web-based dashboard for monitoring
- APIs for integration with other systems

Common Use Cases:
- Bank-to-bank financial data exchange
- Healthcare record transfers
- Supply chain document exchange
- Internal IT file automation`
  },
  {
    _id: 'doc-mft-2', title: 'MFT Security and Encryption',
    description: 'Understanding encryption, certificates, and security best practices in MFT.',
    content: `Security is the cornerstone of any MFT solution. This document covers the key security features and best practices.

Encryption Standards:
- AES-256: Industry standard symmetric encryption for data at rest
- TLS 1.2/1.3: Transport layer security for data in transit
- PGP/GPG: End-to-end encryption for file contents

Certificate Management:
MFT systems use digital certificates for:
1. Server authentication (proving server identity)
2. Client authentication (proving sender identity)
3. Data signing (ensuring non-repudiation)
4. Encryption key exchange

Key Security Features:
- Multi-factor Authentication (MFA)
- Role-Based Access Control (RBAC)
- IP whitelisting and blacklisting
- Automatic key rotation
- Certificate expiry alerts

Compliance:
MFT helps meet regulatory requirements:
- GDPR: Data protection and audit trails
- HIPAA: Healthcare data security
- PCI-DSS: Payment card data protection
- SOX: Financial data integrity

Best Practices:
1. Always use SFTP or FTPS, never plain FTP
2. Rotate encryption keys regularly
3. Enable detailed audit logging
4. Use strong password policies
5. Regularly review access permissions`
  },
  {
    _id: 'doc-mft-3', title: 'MFT Workflow Automation',
    description: 'Setting up automated file transfer workflows and triggers.',
    content: `MFT workflow automation eliminates manual intervention in file transfer processes, reducing errors and improving efficiency.

Workflow Components:
- Triggers: Events that start a workflow (file arrival, schedule, API call)
- Actions: Operations performed (transfer, transform, notify, archive)
- Conditions: Logic that controls flow (if/else, loops)
- Error Handling: What happens when something fails

Types of Triggers:
1. File System Triggers: New file in folder, file modified, file deleted
2. Schedule Triggers: Cron-based scheduling (daily, hourly, etc.)
3. API Triggers: External systems calling MFT APIs
4. Event Triggers: System events, threshold alerts

Common Workflow Patterns:
- Pick-up and Deliver: Monitor folder → encrypt → transfer → notify
- Collect and Aggregate: Gather files from multiple sources → merge → deliver
- Fan-out Distribution: Receive one file → distribute to multiple destinations
- Transform and Route: Receive → convert format → route based on content

Error Handling Strategies:
1. Retry with exponential backoff
2. Dead letter queue for failed transfers
3. Alert notifications (email, SMS, webhook)
4. Automatic rollback on failure
5. Detailed error logging for troubleshooting`
  },
  {
    _id: 'doc-mft-4', title: 'MFT Monitoring and Reporting',
    description: 'Dashboard usage, audit trails, and compliance reporting.',
    content: `Effective monitoring ensures you have full visibility into all file transfer activities across your organization.

Dashboard Overview:
The MFT dashboard provides:
- Real-time transfer status
- Historical transfer reports
- System health metrics
- Alert management
- User activity logs

Key Metrics to Monitor:
1. Transfer Success Rate: % of transfers completing successfully
2. Transfer Latency: Time from initiation to completion
3. Throughput: Data volume transferred per hour/day
4. Error Rate: Number of failed transfers
5. Queue Depth: Pending transfers waiting to execute

Audit Trail:
Every MFT action is logged including:
- Who initiated the transfer
- Source and destination
- File name, size, checksum
- Timestamp (start, end)
- Success/failure status

Compliance Reporting:
Generate reports for:
- Regulatory audits (show all transfers in a period)
- Security reviews (failed login attempts, access violations)
- Performance analysis (SLA compliance)
- Capacity planning (growth trends)

Best Practices:
1. Set up proactive alerts before issues become critical
2. Review audit logs weekly
3. Archive logs for compliance retention periods
4. Automate compliance report generation`
  }
];

const MFT_QUIZ = {
  passingScore: 80,
  questions: [
    { _id: 'q-mft-1', question: 'What does MFT stand for?', options: [{ text: 'Manual File Transfer', isCorrect: false }, { text: 'Managed File Transfer', isCorrect: true }, { text: 'Multiple File Transfer', isCorrect: false }, { text: 'Monitored File Transfer', isCorrect: false }], explanation: 'MFT stands for Managed File Transfer — a platform for secure, compliant, and automated file exchange.' },
    { _id: 'q-mft-2', question: 'Which encryption standard is commonly used for data at rest in MFT?', options: [{ text: 'MD5', isCorrect: false }, { text: 'SHA-1', isCorrect: false }, { text: 'AES-256', isCorrect: true }, { text: 'DES', isCorrect: false }], explanation: 'AES-256 is the industry standard symmetric encryption algorithm used for protecting data at rest.' },
    { _id: 'q-mft-3', question: 'Which protocol should NEVER be used in a secure MFT environment?', options: [{ text: 'SFTP', isCorrect: false }, { text: 'FTPS', isCorrect: false }, { text: 'Plain FTP', isCorrect: true }, { text: 'HTTPS', isCorrect: false }], explanation: 'Plain FTP transmits data and credentials in cleartext with no encryption, making it insecure.' },
    { _id: 'q-mft-4', question: 'What is the primary advantage of MFT over basic FTP?', options: [{ text: 'Faster transfer speeds', isCorrect: false }, { text: 'Centralized management, audit trails, and encryption', isCorrect: true }, { text: 'Lower cost', isCorrect: false }, { text: 'Simpler configuration', isCorrect: false }], explanation: 'MFT provides centralized management, comprehensive audit trails, encryption, and automation that basic FTP lacks.' },
    { _id: 'q-mft-5', question: 'Which compliance regulation is most relevant to healthcare file transfers?', options: [{ text: 'PCI-DSS', isCorrect: false }, { text: 'SOX', isCorrect: false }, { text: 'HIPAA', isCorrect: true }, { text: 'GDPR', isCorrect: false }], explanation: 'HIPAA governs the security of healthcare data.' },
    { _id: 'q-mft-6', question: 'What type of trigger starts a workflow when a new file appears in a folder?', options: [{ text: 'Schedule Trigger', isCorrect: false }, { text: 'API Trigger', isCorrect: false }, { text: 'File System Trigger', isCorrect: true }, { text: 'Event Trigger', isCorrect: false }], explanation: 'File System Triggers monitor directories and fire when files are created, modified, or deleted.' },
    { _id: 'q-mft-7', question: 'What is a "dead letter queue" in MFT error handling?', options: [{ text: 'A queue for deleted files', isCorrect: false }, { text: 'A holding area for transfers that have permanently failed', isCorrect: true }, { text: 'A backup transfer route', isCorrect: false }, { text: 'A log of expired certificates', isCorrect: false }], explanation: 'A dead letter queue holds transfers that have exhausted all retry attempts, allowing manual review.' },
    { _id: 'q-mft-8', question: 'Which of the following is NOT a key metric for MFT monitoring?', options: [{ text: 'Transfer Success Rate', isCorrect: false }, { text: 'Transfer Latency', isCorrect: false }, { text: 'Employee Satisfaction Score', isCorrect: true }, { text: 'Queue Depth', isCorrect: false }], explanation: 'Employee Satisfaction Score is an HR metric, not an MFT operational metric.' },
    { _id: 'q-mft-9', question: 'What does non-repudiation mean in the context of MFT?', options: [{ text: 'Files cannot be deleted', isCorrect: false }, { text: 'Transfers cannot be denied or disputed by the sender', isCorrect: true }, { text: 'Transfers are automatically retried', isCorrect: false }, { text: 'Files are compressed during transfer', isCorrect: false }], explanation: 'Non-repudiation ensures that a sender cannot deny having sent a file, typically achieved through digital signatures.' },
    { _id: 'q-mft-10', question: 'What is the recommended TLS version for MFT in transit encryption?', options: [{ text: 'TLS 1.0', isCorrect: false }, { text: 'TLS 1.1', isCorrect: false }, { text: 'TLS 1.2 or 1.3', isCorrect: true }, { text: 'SSL 3.0', isCorrect: false }], explanation: 'TLS 1.2 and 1.3 are the current secure standards. TLS 1.0, 1.1, and SSL are deprecated.' }
  ]
};

// ─── webMethods ──────────────────────────────────────────────────────────────
const WEBMETHODS_DOCUMENTS = [
  {
    _id: 'doc-wm-1', title: 'Introduction to webMethods Integration Platform',
    description: 'Overview of Software AG webMethods and its role in enterprise integration.',
    content: `webMethods is Software AG's enterprise integration platform that enables organizations to connect applications, data, and people across on-premise and cloud environments.

What is webMethods?
webMethods provides a comprehensive suite of integration tools:
- Integration Server: Core runtime for executing integration logic
- Trading Networks: B2B document exchange and partner management
- API Gateway: Secure API management and publishing
- Business Process Management (BPM): Workflow automation
- Universal Messaging: Event-driven messaging infrastructure

Key Capabilities:
1. Application Integration: Connect SAP, Salesforce, Oracle, and hundreds of other systems
2. B2B Integration: Exchange EDI, XML, and other business documents with trading partners
3. API Management: Create, publish, secure, and monitor APIs
4. Cloud Integration: Connect SaaS applications and hybrid environments
5. Event Processing: Real-time event detection and response

Architecture Overview:
webMethods follows a service-oriented architecture (SOA):
- Services are reusable units of integration logic
- Flows orchestrate multiple services into business processes
- Adapters connect to external systems (databases, ERPs, messaging)
- The Integration Server hosts and executes all services

Common Use Cases:
- Order-to-cash process automation
- Supply chain integration with suppliers and distributors
- Healthcare data exchange (HL7, FHIR)
- Financial transaction processing
- Real-time inventory synchronization`
  },
  {
    _id: 'doc-wm-2', title: 'webMethods Flow Services and Development',
    description: 'Building integration flows, services, and adapters in webMethods.',
    content: `Flow services are the primary building blocks of webMethods integration logic. They define the sequence of steps to process and route data.

Flow Service Basics:
A flow service consists of:
- INVOKE steps: Call other services or adapters
- BRANCH steps: Conditional logic (if/else)
- LOOP steps: Iterate over lists or arrays
- MAP steps: Transform and map data between formats
- SEQUENCE steps: Group related steps together
- TRY/CATCH: Error handling blocks

Pipeline Concept:
The pipeline is webMethods' data container:
- All data flows through the pipeline as key-value pairs
- Input documents enter the pipeline at service start
- Each step can read from and write to the pipeline
- Output documents are extracted from the pipeline at service end

Data Transformation:
webMethods supports multiple transformation approaches:
1. Drag-and-drop mapping in the Flow editor
2. XSLT transformations for XML data
3. Built-in string, date, and math functions
4. Custom Java services for complex logic

Adapter Framework:
Adapters connect webMethods to external systems:
- JDBC Adapter: Database connectivity (Oracle, SQL Server, PostgreSQL)
- SAP Adapter: Direct RFC/BAPI calls to SAP systems
- JMS Adapter: Message queue integration (ActiveMQ, IBM MQ)
- File Adapter: File system monitoring and processing
- HTTP/REST Adapter: Web service and REST API calls

Best Practices:
1. Keep services small and focused (single responsibility)
2. Use meaningful naming conventions
3. Always implement error handling
4. Log important pipeline values for debugging
5. Use IS packages to organize related services`
  },
  {
    _id: 'doc-wm-3', title: 'B2B Integration with Trading Networks',
    description: 'Partner management, document exchange, and EDI processing.',
    content: `webMethods Trading Networks (TN) is the B2B component that manages partner relationships and document exchange.

Trading Networks Core Concepts:
- Partners: External organizations you exchange documents with
- Partner Profiles: Configuration for each trading partner (IDs, protocols, certificates)
- Document Types: Definitions of business documents (EDI 850, EDIFACT ORDERS, etc.)
- Processing Rules: Logic that determines how to handle incoming documents
- Transactions: Individual document exchange instances

Supported B2B Standards:
1. EDI (Electronic Data Interchange):
   - ANSI X12: Used primarily in North America (850 PO, 856 ASN, 810 Invoice)
   - EDIFACT: International standard (ORDERS, DESADV, INVOIC)
2. XML-based Standards:
   - RosettaNet: High-tech industry standard
   - HL7: Healthcare data exchange
   - OAGIS: Open Applications Group Integration Specification
3. Transport Protocols:
   - AS2: Secure HTTP-based EDI transport
   - SFTP: Secure file transfer
   - VAN: Value-Added Network connectivity

Document Processing Flow:
1. Document arrives via configured transport (AS2, SFTP, etc.)
2. TN identifies the sender and document type
3. Processing rules determine the handling logic
4. Document is transformed if needed
5. Routed to backend systems (ERP, WMS, etc.)
6. Acknowledgment sent back to partner

Partner Onboarding Process:
1. Create partner profile with identification (DUNS, GLN, etc.)
2. Configure transport (AS2 certificates, SFTP credentials)
3. Define document types and processing rules
4. Test with sample documents
5. Go live with production traffic`
  },
  {
    _id: 'doc-wm-4', title: 'API Management with webMethods API Gateway',
    description: 'Creating, securing, and monitoring APIs using webMethods API Gateway.',
    content: `webMethods API Gateway provides a comprehensive platform for managing the full API lifecycle from creation to retirement.

API Gateway Architecture:
- API Gateway Server: Runtime that processes API requests
- API Portal: Developer-facing portal for API discovery and documentation
- API Analytics: Usage metrics, performance monitoring, and reporting
- Policy Engine: Enforces security, throttling, and transformation policies

Creating APIs:
APIs can be created in multiple ways:
1. Import from OpenAPI/Swagger specification
2. Import from WSDL (SOAP services)
3. Create from scratch using the UI
4. Auto-discover from existing webMethods services

Security Policies:
API Gateway supports multiple authentication mechanisms:
- API Key: Simple key-based authentication
- OAuth 2.0: Token-based authorization (Authorization Code, Client Credentials)
- JWT: JSON Web Token validation
- Basic Authentication: Username/password
- Mutual TLS: Certificate-based client authentication

Traffic Management:
- Rate Limiting: Control requests per second/minute/hour
- Throttling: Smooth out traffic spikes
- Quota Management: Monthly/daily usage limits per consumer
- Circuit Breaker: Prevent cascade failures

API Versioning:
Best practices for API versioning:
1. Use URL versioning (/api/v1/, /api/v2/)
2. Maintain backward compatibility when possible
3. Deprecate old versions with advance notice
4. Document breaking changes clearly

Monitoring and Analytics:
- Real-time dashboards showing API health
- Error rate tracking and alerting
- Latency percentile analysis (P50, P95, P99)
- Consumer usage reports for billing/chargeback`
  }
];

const WEBMETHODS_QUIZ = {
  passingScore: 80,
  questions: [
    { _id: 'q-wm-1', question: 'What is the core runtime component of webMethods that executes integration logic?', options: [{ text: 'Trading Networks', isCorrect: false }, { text: 'Integration Server', isCorrect: true }, { text: 'API Gateway', isCorrect: false }, { text: 'Universal Messaging', isCorrect: false }], explanation: 'The Integration Server is the core runtime that hosts and executes all webMethods services and flows.' },
    { _id: 'q-wm-2', question: 'What is the "pipeline" in webMethods?', options: [{ text: 'A file transfer channel', isCorrect: false }, { text: 'A data container that holds key-value pairs flowing through a service', isCorrect: true }, { text: 'A network connection between servers', isCorrect: false }, { text: 'A deployment pipeline for CI/CD', isCorrect: false }], explanation: 'The pipeline is webMethods\' in-memory data container where all data flows as key-value pairs during service execution.' },
    { _id: 'q-wm-3', question: 'Which EDI standard is primarily used in North America?', options: [{ text: 'EDIFACT', isCorrect: false }, { text: 'RosettaNet', isCorrect: false }, { text: 'ANSI X12', isCorrect: true }, { text: 'HL7', isCorrect: false }], explanation: 'ANSI X12 is the EDI standard predominantly used in North America for transactions like purchase orders (850) and invoices (810).' },
    { _id: 'q-wm-4', question: 'What does AS2 stand for in B2B integration?', options: [{ text: 'Application Server 2', isCorrect: false }, { text: 'Applicability Statement 2', isCorrect: true }, { text: 'Automated Sync 2', isCorrect: false }, { text: 'Advanced Security 2', isCorrect: false }], explanation: 'AS2 (Applicability Statement 2) is a secure HTTP-based protocol for EDI document exchange between trading partners.' },
    { _id: 'q-wm-5', question: 'Which flow step is used for conditional logic in webMethods?', options: [{ text: 'INVOKE', isCorrect: false }, { text: 'LOOP', isCorrect: false }, { text: 'BRANCH', isCorrect: true }, { text: 'MAP', isCorrect: false }], explanation: 'BRANCH steps implement conditional logic (if/else) in webMethods flow services.' },
    { _id: 'q-wm-6', question: 'What authentication mechanism uses tokens issued by an authorization server?', options: [{ text: 'API Key', isCorrect: false }, { text: 'Basic Authentication', isCorrect: false }, { text: 'OAuth 2.0', isCorrect: true }, { text: 'IP Whitelisting', isCorrect: false }], explanation: 'OAuth 2.0 is a token-based authorization framework where an authorization server issues access tokens.' },
    { _id: 'q-wm-7', question: 'What is the purpose of a Circuit Breaker in API Gateway?', options: [{ text: 'To encrypt API traffic', isCorrect: false }, { text: 'To prevent cascade failures when a backend service is down', isCorrect: true }, { text: 'To route traffic to multiple backends', isCorrect: false }, { text: 'To log API requests', isCorrect: false }], explanation: 'A Circuit Breaker stops sending requests to a failing backend service, preventing cascade failures across the system.' },
    { _id: 'q-wm-8', question: 'Which component manages partner profiles and document exchange rules in webMethods?', options: [{ text: 'Integration Server', isCorrect: false }, { text: 'API Gateway', isCorrect: false }, { text: 'Trading Networks', isCorrect: true }, { text: 'Universal Messaging', isCorrect: false }], explanation: 'Trading Networks manages B2B partner profiles, document types, and processing rules for document exchange.' },
    { _id: 'q-wm-9', question: 'What is the recommended approach for API versioning?', options: [{ text: 'Never version APIs', isCorrect: false }, { text: 'Use URL versioning like /api/v1/', isCorrect: true }, { text: 'Use only HTTP headers for versioning', isCorrect: false }, { text: 'Create a new domain for each version', isCorrect: false }], explanation: 'URL versioning (/api/v1/, /api/v2/) is the most common and visible approach to API versioning.' },
    { _id: 'q-wm-10', question: 'Which adapter would you use to call SAP RFC/BAPI functions from webMethods?', options: [{ text: 'JDBC Adapter', isCorrect: false }, { text: 'JMS Adapter', isCorrect: false }, { text: 'SAP Adapter', isCorrect: true }, { text: 'File Adapter', isCorrect: false }], explanation: 'The SAP Adapter provides direct connectivity to SAP systems via RFC (Remote Function Call) and BAPI interfaces.' }
  ]
};

// ─── SAP UI5 / Fiori ─────────────────────────────────────────────────────────
const UI5_DOCUMENTS = [
  {
    _id: 'doc-ui5-1', title: 'Introduction to SAPUI5 and SAP Fiori',
    description: 'Understanding the SAPUI5 framework and SAP Fiori design principles.',
    content: `SAPUI5 is a JavaScript UI framework developed by SAP for building enterprise-grade web applications. SAP Fiori is the design language and UX paradigm built on top of SAPUI5.

What is SAPUI5?
SAPUI5 is based on:
- HTML5, CSS3, and JavaScript (ES6+)
- MVC (Model-View-Controller) architecture
- OpenUI5: The open-source version of SAPUI5
- Rich library of 500+ UI controls

SAP Fiori Design Principles:
1. Role-based: Apps tailored to specific user roles
2. Adaptive: Works on desktop, tablet, and mobile
3. Simple: Focus on the most important tasks
4. Coherent: Consistent look and feel across all apps
5. Delightful: Pleasant and engaging user experience

Fiori App Types:
- Transactional Apps: Create, read, update, delete business objects
- Analytical Apps: Charts, KPIs, and data visualization
- Fact Sheet Apps: Overview of a business object and its relationships
- Smart Business Apps: Real-time KPI monitoring

Development Tools:
- SAP Business Application Studio (BAS): Cloud-based IDE
- VS Code with SAP Fiori Tools extension
- SAP Web IDE (legacy)
- Yeoman generators for project scaffolding

Key Frameworks and Libraries:
- sap.m: Mobile-first controls (most commonly used)
- sap.ui.core: Core framework
- sap.ui.layout: Layout containers
- sap.ui.table: Advanced table controls
- sap.viz: Data visualization and charts`
  },
  {
    _id: 'doc-ui5-2', title: 'MVC Architecture in SAPUI5',
    description: 'Models, Views, and Controllers — the building blocks of SAPUI5 apps.',
    content: `SAPUI5 follows the MVC pattern to separate concerns and make applications maintainable and testable.

Model (M):
Models hold the application data and business logic.

Types of Models:
1. JSON Model: Client-side model for local data
   - Fast, no server round-trips
   - Good for small datasets and UI state
   - Example: new sap.ui.model.json.JSONModel({ name: "John" })

2. OData Model (V2/V4): Server-side model connected to OData services
   - Automatic CRUD operations
   - Supports filtering, sorting, paging
   - Binding to SAP backend data

3. Resource Model: For internationalization (i18n)
   - Stores translatable text strings
   - Supports multiple languages

View (V):
Views define the UI structure. SAPUI5 supports multiple view types:
1. XML Views (recommended): Declarative, readable, tooling support
2. JSON Views: Less common
3. JavaScript Views: Programmatic, full control
4. HTML Views: Legacy approach

XML View Example:
<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m">
  <Page title="My App">
    <Button text="Click Me" press=".onPress"/>
  </Page>
</mvc:View>

Controller (C):
Controllers contain the event handling and business logic.
- One controller per view
- Lifecycle hooks: onInit, onBeforeRendering, onAfterRendering, onExit
- Event handlers for user interactions
- Data binding and model manipulation

Data Binding:
SAPUI5 supports four binding types:
1. Property Binding: {/propertyName} — binds a single value
2. Aggregation Binding: items="{/items}" — binds a list
3. Element Binding: bindElement("/item/0") — binds a context
4. Expression Binding: {= ${'/price'} > 100 ? 'High' : 'Low'}`
  },
  {
    _id: 'doc-ui5-3', title: 'OData Services and Backend Connectivity',
    description: 'Connecting SAPUI5 apps to SAP backend systems via OData.',
    content: `OData (Open Data Protocol) is the standard protocol for connecting SAPUI5 applications to SAP backend systems.

What is OData?
OData is a REST-based protocol that:
- Standardizes CRUD operations via HTTP methods (GET, POST, PUT, DELETE)
- Uses URLs to address resources (/Products, /Products(1))
- Returns data in JSON or XML format
- Supports filtering, sorting, paging, and expanding related entities

OData V2 vs V4:
OData V2:
- Widely used in SAP systems (ABAP backend)
- Mature tooling and adapter support
- sap.ui.model.odata.v2.ODataModel

OData V4:
- Modern standard with better performance
- Supports batch requests natively
- sap.ui.model.odata.v4.ODataModel
- Recommended for new CAP-based services

Creating OData Services in SAP:
1. ABAP Backend: Use SE11/SE80 to create CDS views, then expose via /IWFND/MAINT_SERVICE
2. CAP (Node.js/Java): Define entities in CDS, framework auto-generates OData
3. SAP Gateway: Transaction SEGW for manual service creation

Common OData Operations:
- Read collection: GET /sap/opu/odata/sap/SERVICE/EntitySet
- Read single: GET /EntitySet(key='value')
- Create: POST /EntitySet with JSON body
- Update: PUT or PATCH /EntitySet(key='value')
- Delete: DELETE /EntitySet(key='value')
- Filter: GET /EntitySet?$filter=Price gt 100
- Sort: GET /EntitySet?$orderby=Name asc
- Expand: GET /EntitySet?$expand=ToItems

Manifest.json Configuration:
{
  "sap.app": { "dataSources": {
    "mainService": { "uri": "/sap/opu/odata/sap/MY_SERVICE/", "type": "OData" }
  }},
  "sap.ui5": { "models": {
    "": { "dataSource": "mainService", "type": "sap.ui.model.odata.v2.ODataModel" }
  }}
}`
  },
  {
    _id: 'doc-ui5-4', title: 'Fiori Deployment and Launchpad Configuration',
    description: 'Deploying Fiori apps to SAP systems and configuring the Fiori Launchpad.',
    content: `Deploying SAP Fiori applications involves publishing them to the SAP system and making them accessible through the Fiori Launchpad.

Deployment Options:
1. ABAP Repository (on-premise):
   - Deploy using SAP Business Application Studio or VS Code
   - Files stored in BSP application on ABAP server
   - Transaction SE80 or /UI5/UI5_REPOSITORY_LOAD

2. SAP BTP (Cloud):
   - Deploy to Cloud Foundry or HTML5 Application Repository
   - Managed by SAP BTP Cockpit
   - Supports multi-tenancy and scalability

3. SAP Launchpad Service (BTP):
   - Central entry point for all Fiori apps
   - Managed content and role-based access

Fiori Launchpad (FLP):
The Fiori Launchpad is the central hub for accessing Fiori apps:
- Tiles: Visual shortcuts to individual apps
- Groups: Organize tiles by business area
- Catalogs: Collections of tiles assigned to roles
- Spaces and Pages: Modern layout for organizing content

Configuration Steps:
1. Create a Semantic Object and Action (e.g., SalesOrder-display)
2. Create a Target Mapping linking the semantic object to the app
3. Create a Tile with the semantic object/action
4. Add the tile to a Catalog
5. Assign the Catalog to a Role
6. Assign the Role to users

Navigation Between Apps:
- Cross-app navigation using semantic objects
- sap.ushell.Container.getService("CrossApplicationNavigation")
- toExternal({ target: { semanticObject: "SalesOrder", action: "display" }, params: { ID: "12345" } })

Performance Best Practices:
1. Use Component Preloading (async: true in manifest)
2. Enable OData batch requests
3. Minimize initial data load with lazy loading
4. Use SAP Fiori Tools for performance analysis
5. Enable browser caching for static resources`
  }
];

const UI5_QUIZ = {
  passingScore: 80,
  questions: [
    { _id: 'q-ui5-1', question: 'What does MVC stand for in SAPUI5?', options: [{ text: 'Module-View-Component', isCorrect: false }, { text: 'Model-View-Controller', isCorrect: true }, { text: 'Model-View-Component', isCorrect: false }, { text: 'Module-View-Controller', isCorrect: false }], explanation: 'MVC stands for Model-View-Controller, the architectural pattern used in SAPUI5 to separate data, UI, and logic.' },
    { _id: 'q-ui5-2', question: 'Which SAPUI5 model type is used for internationalization (i18n)?', options: [{ text: 'JSON Model', isCorrect: false }, { text: 'OData Model', isCorrect: false }, { text: 'Resource Model', isCorrect: true }, { text: 'XML Model', isCorrect: false }], explanation: 'The Resource Model is used for i18n, storing translatable text strings in .properties files.' },
    { _id: 'q-ui5-3', question: 'Which view type is recommended for SAPUI5 development?', options: [{ text: 'JavaScript View', isCorrect: false }, { text: 'HTML View', isCorrect: false }, { text: 'JSON View', isCorrect: false }, { text: 'XML View', isCorrect: true }], explanation: 'XML Views are recommended because they are declarative, readable, and have excellent tooling support.' },
    { _id: 'q-ui5-4', question: 'What HTTP method is used to create a new record via OData?', options: [{ text: 'GET', isCorrect: false }, { text: 'PUT', isCorrect: false }, { text: 'POST', isCorrect: true }, { text: 'DELETE', isCorrect: false }], explanation: 'POST is used to create new records in OData services.' },
    { _id: 'q-ui5-5', question: 'What is the Fiori Launchpad?', options: [{ text: 'A development IDE for Fiori apps', isCorrect: false }, { text: 'The central hub for accessing all Fiori applications', isCorrect: true }, { text: 'A testing framework for UI5', isCorrect: false }, { text: 'A deployment tool for SAP systems', isCorrect: false }], explanation: 'The Fiori Launchpad (FLP) is the central entry point where users access all their Fiori applications via tiles.' },
    { _id: 'q-ui5-6', question: 'Which OData query option is used to filter records?', options: [{ text: '$orderby', isCorrect: false }, { text: '$expand', isCorrect: false }, { text: '$filter', isCorrect: true }, { text: '$select', isCorrect: false }], explanation: '$filter is the OData query option used to filter records, e.g., $filter=Price gt 100.' },
    { _id: 'q-ui5-7', question: 'What is the open-source version of SAPUI5 called?', options: [{ text: 'FioriUI', isCorrect: false }, { text: 'OpenUI5', isCorrect: true }, { text: 'SAPUI5 Community', isCorrect: false }, { text: 'UI5 Free', isCorrect: false }], explanation: 'OpenUI5 is the open-source version of SAPUI5, available on GitHub under the Apache 2.0 license.' },
    { _id: 'q-ui5-8', question: 'Which controller lifecycle hook is called when the view is first initialized?', options: [{ text: 'onBeforeRendering', isCorrect: false }, { text: 'onAfterRendering', isCorrect: false }, { text: 'onInit', isCorrect: true }, { text: 'onExit', isCorrect: false }], explanation: 'onInit is called once when the controller is instantiated, before the view is rendered.' },
    { _id: 'q-ui5-9', question: 'What is a Semantic Object in Fiori Launchpad navigation?', options: [{ text: 'A UI control for displaying data', isCorrect: false }, { text: 'A business entity used as the target for cross-app navigation', isCorrect: true }, { text: 'A type of OData entity', isCorrect: false }, { text: 'A CSS class for styling', isCorrect: false }], explanation: 'A Semantic Object represents a business entity (like SalesOrder) used to define navigation targets in the Fiori Launchpad.' },
    { _id: 'q-ui5-10', question: 'Which SAP Fiori design principle ensures apps work on desktop, tablet, and mobile?', options: [{ text: 'Role-based', isCorrect: false }, { text: 'Simple', isCorrect: false }, { text: 'Adaptive', isCorrect: true }, { text: 'Coherent', isCorrect: false }], explanation: 'The Adaptive principle ensures SAP Fiori apps are responsive and work across all device types.' }
  ]
};
