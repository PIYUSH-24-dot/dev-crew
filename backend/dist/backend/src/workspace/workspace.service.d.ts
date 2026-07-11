import { PrismaService } from '../prisma.service';
import { ProjectBrain } from '../../../shared/src/types';
export declare class WorkspaceService {
    private prisma;
    private brainStore;
    constructor(prisma: PrismaService);
    getWorkspace(projectId: string): Promise<ProjectBrain>;
    saveWorkspace(brain: ProjectBrain, commitMessage?: string): Promise<boolean>;
    runSelfHealingCompile(projectId: string): Promise<{
        success: boolean;
        logs: string[];
        errors?: string;
    }>;
    private getMockDefaultBrain;
}
