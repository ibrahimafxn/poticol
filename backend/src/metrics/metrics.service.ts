import { Injectable } from '@nestjs/common';
import { InjectMetric } from '@willsoto/nestjs-prometheus';
import { Counter, Histogram } from 'prom-client';

@Injectable()
export class MetricsService {
  constructor(
    @InjectMetric('http_requests_total')
    private readonly requestsTotal: Counter<string>,

    @InjectMetric('http_request_duration_seconds')
    private readonly requestDuration: Histogram<string>,

    @InjectMetric('auth_login_total')
    private readonly loginTotal: Counter<string>,

    @InjectMetric('rgpd_export_total')
    private readonly rgpdExportTotal: Counter<string>,

    @InjectMetric('rgpd_effacement_total')
    private readonly rgpdEffacementTotal: Counter<string>,
  ) {}

  incRequests(method: string, route: string, status: number) {
    this.requestsTotal.inc({ method, route, status: String(status) });
  }

  observeDuration(method: string, route: string, durationSeconds: number) {
    this.requestDuration.observe({ method, route }, durationSeconds);
  }

  incLogin(success: boolean) {
    this.loginTotal.inc({ success: success ? 'true' : 'false' });
  }

  incRgpdExport() {
    this.rgpdExportTotal.inc();
  }

  incRgpdEffacement() {
    this.rgpdEffacementTotal.inc();
  }
}
