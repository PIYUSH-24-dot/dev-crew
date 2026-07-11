export type PlatformType = 'website' | 'mobile';
export type AgentType = 'product-manager' | 'architect' | 'frontend' | 'backend' | 'database' | 'security' | 'qa' | 'devops';
export interface AgentLog {
    id: string;
    agent: AgentType;
    message: string;
    status: 'idle' | 'running' | 'success' | 'error';
    timestamp: string;
}
export interface DbField {
    name: string;
    type: 'String' | 'Int' | 'Boolean' | 'DateTime' | 'Float';
    isId: boolean;
    isUnique: boolean;
    isNullable: boolean;
    default?: string;
}
export interface DbTable {
    name: string;
    fields: DbField[];
}
export interface DbRelation {
    fromTable: string;
    fromField: string;
    toTable: string;
    toField: string;
    cardinality: '1:1' | '1:N' | 'N:M';
}
export interface SmartAction {
    trigger: 'onClick' | 'onSubmit' | 'onChange';
    actionType: 'Navigate' | 'SubmitForm' | 'CallApi' | 'OpenModal' | 'CloseModal' | 'CustomCode';
    payload: Record<string, any>;
}
export interface VisualComponent {
    id: string;
    type: 'Navbar' | 'Hero' | 'Card' | 'Button' | 'Form' | 'Table' | 'Grid' | 'Input' | 'Modal' | 'Sidebar' | 'Footer' | 'Charts' | 'Accordion' | 'Tabs';
    props: {
        text?: string;
        className?: string;
        style?: Record<string, string>;
        [key: string]: any;
    };
    actions: SmartAction[];
    children?: VisualComponent[];
}
export interface FlowNode {
    id: string;
    type: 'API_Trigger' | 'Auth_Check' | 'DB_Query' | 'Webhook' | 'Email_Trigger' | 'Stripe_Payment' | 'Condition' | 'Loop' | 'Custom_JS';
    data: Record<string, any>;
    position: {
        x: number;
        y: number;
    };
}
export interface FlowEdge {
    id: string;
    source: string;
    target: string;
    label?: string;
    condition?: string;
}
export interface BackendFlow {
    id: string;
    name: string;
    nodes: FlowNode[];
    edges: FlowEdge[];
}
export interface PageDefinition {
    id: string;
    name: string;
    path: string;
    layout: VisualComponent[];
}
export interface NavLink {
    label: string;
    targetPageId: string;
}
export interface PluginConfig {
    name: string;
    enabled: boolean;
    keys: Record<string, string>;
}
export interface ProjectVersion {
    id: string;
    timestamp: string;
    commitMessage: string;
    author: 'User' | 'AI Agent';
    brainSnapshot: Omit<ProjectBrain, 'versions'>;
}
export interface ProjectBrain {
    projectId: string;
    metadata: {
        name: string;
        description: string;
        platformType: PlatformType;
    };
    specification: {
        requirements: string[];
        userRoles: string[];
        authProviders: ('google' | 'github' | 'email')[];
    };
    databaseSchema: {
        tables: DbTable[];
        relations: DbRelation[];
    };
    pages: PageDefinition[];
    navigation: NavLink[];
    backendFlows: BackendFlow[];
    plugins: PluginConfig[];
    versions: ProjectVersion[];
    generatedFiles: {
        path: string;
        content: string;
    }[];
    designSystem?: Record<string, string>;
}
