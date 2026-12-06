import { Body, Controller, Get, Headers, Module, Param, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser, Roles, type Principal } from '../auth/access';
import { AiModule } from '../ai/ai.module';
import { CatalogService } from './catalog.service';
import { EssaysService } from './essays.service';
import { ProgressService } from './progress.service';

@Controller('questions')
class CatalogController {
  constructor(private readonly catalog: CatalogService) {}
  @Get() list(@Query() query: Record<string,string>,@CurrentUser() user?:Principal) {return this.catalog.list(query,user?.id);}
  @Get(':id') detail(@Param('id') id:string,@CurrentUser() user?:Principal) {return this.catalog.detail(id,user?.id);}
}

@Controller()
@Roles('learner')
class WritingController {
  constructor(private readonly essays:EssaysService,private readonly progress:ProgressService) {}
  @Get('essays') list(@CurrentUser() user:Principal,@Query('cursor') cursor?:string) {return this.essays.list(user.id,cursor);}
  @Post('essays') create(@CurrentUser() user:Principal,@Body() body:Record<string,unknown>) {return this.essays.create(user.id,body);}
  @Get('essays/:id') detail(@Param('id') id:string,@CurrentUser() user:Principal) {return this.essays.detail(id,user.id);}
  @Patch('essays/:id/draft') save(@Param('id') id:string,@CurrentUser() user:Principal,@Body() body:Record<string,unknown>) {return this.essays.save(id,user.id,body);}
  @Get('essays/:id/versions') versions(@Param('id') id:string,@CurrentUser() user:Principal) {return this.essays.versions(id,user.id);}
  @Get('essay-versions/:id') version(@Param('id') id:string,@CurrentUser() user:Principal) {return this.essays.version(id,user.id);}
  @Post('essays/:id/versions') submit(@Param('id') id:string,@CurrentUser() user:Principal,@Body() body:Record<string,unknown>,@Headers('idempotency-key') key:string) {return this.essays.submit(id,user.id,body,key);}
  @Post('assessment-sessions') start(@CurrentUser() user:Principal,@Body() body:Record<string,unknown>) {return this.essays.start(user.id,body);}
  @Get('assessment-sessions') sessions(@CurrentUser() user:Principal) {return this.essays.sessions(user.id);}
  @Post('assessment-sessions/:id/submit') finish(@Param('id') id:string,@CurrentUser() user:Principal) {return this.essays.finish(id,user.id);}
  @Get('me/progress') report(@CurrentUser() user:Principal) {return this.progress.read(user.id);}
  @Patch('me/preferences') prefs(@CurrentUser() user:Principal,@Body() body:Record<string,unknown>) {return this.progress.update(user.id,body);}
}

@Module({imports:[AiModule],controllers:[CatalogController,WritingController],providers:[CatalogService,EssaysService,ProgressService]})
export class WritingModule {}
