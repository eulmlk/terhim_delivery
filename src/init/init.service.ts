import { Injectable, OnModuleInit } from '@nestjs/common';
import { AdminService } from 'src/admin/admin.service';

@Injectable()
export class InitService implements OnModuleInit {
  constructor(private readonly adminService: AdminService) {}

  async onModuleInit() {
    await this.adminService.createAdmin('admin', 'admin');
  }
}
