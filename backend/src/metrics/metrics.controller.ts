// Le contrôleur /metrics est géré par PrometheusModule.
// Ce fichier expose un endpoint /metrics/status pour les tests internes.
import { Controller, Get } from '@nestjs/common';

@Controller('metrics')
export class MetricsController {
  @Get('status')
  status() {
    return { status: 'ok', collector: 'prometheus' };
  }
}
