import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { WorkspaceService } from './workspace.service';
import { ProjectBrain } from '../../../shared/src/types';

@Controller('api/workspace')
export class WorkspaceController {
  constructor(private readonly workspaceService: WorkspaceService) {}

  @Get(':id')
  async getWorkspace(@Param('id') id: string): Promise<ProjectBrain> {
    return this.workspaceService.getWorkspace(id);
  }

  @Post()
  async saveWorkspace(
    @Body() body: { brain: ProjectBrain; commitMessage?: string }
  ): Promise<{ success: boolean }> {
    const success = await this.workspaceService.saveWorkspace(body.brain, body.commitMessage);
    return { success };
  }

  @Post(':id/compile')
  async compileWorkspace(
    @Param('id') id: string
  ): Promise<{ success: boolean; logs: string[]; errors?: string }> {
    return this.workspaceService.runSelfHealingCompile(id);
  }
}
