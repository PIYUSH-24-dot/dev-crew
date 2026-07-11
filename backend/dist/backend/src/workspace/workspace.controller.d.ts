import { WorkspaceService } from './workspace.service';
import { ProjectBrain } from '../../../shared/src/types';
export declare class WorkspaceController {
    private readonly workspaceService;
    constructor(workspaceService: WorkspaceService);
    getWorkspace(id: string): Promise<ProjectBrain>;
    saveWorkspace(body: {
        brain: ProjectBrain;
        commitMessage?: string;
    }): Promise<{
        success: boolean;
    }>;
    compileWorkspace(id: string): Promise<{
        success: boolean;
        logs: string[];
        errors?: string;
    }>;
}
