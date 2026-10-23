import { Controller, Get, Header, Query } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AnalyticsService } from '../analytics/analytics.service';
import { OpenDataPaginationQueryDto } from '../common/query.dto';
import {
  OPEN_DATA_MAX_CSV_ROWS,
  OPEN_DATA_MAX_PAGE_LIMIT,
  throttleEnv,
} from '../config/throttle-env';
import { PointsService } from '../points/points.service';
import { RecyclersService } from '../recyclers/recyclers.service';
import { ReportsService } from '../reports/reports.service';
import { pointsToGeoJson } from './points-geojson';

const OPEN_DATA_DEFAULT_LIMIT = 100;

@Controller('open-data')
@Throttle({
  openData: {
    limit: throttleEnv.openData.limit,
    ttl: throttleEnv.openData.ttl,
  },
})
export class OpenDataController {
  constructor(
    private readonly analytics: AnalyticsService,
    private readonly points: PointsService,
    private readonly recyclers: RecyclersService,
    private readonly reports: ReportsService,
  ) {}

  @Get('dashboard')
  dashboard() {
    return this.analytics.publicDashboard();
  }

  @Get('points')
  pointsList(@Query() query: OpenDataPaginationQueryDto) {
    const limit = query.limit ?? OPEN_DATA_DEFAULT_LIMIT;
    return this.points.findAll(
      undefined,
      undefined,
      undefined,
      query.page,
      limit,
      OPEN_DATA_MAX_PAGE_LIMIT,
      query.bbox,
    );
  }

  @Get('recyclers')
  recyclersList(@Query() query: OpenDataPaginationQueryDto) {
    const limit = query.limit ?? OPEN_DATA_DEFAULT_LIMIT;
    return this.recyclers.findVerified(
      undefined,
      query.page,
      limit,
      OPEN_DATA_MAX_PAGE_LIMIT,
    );
  }

  @Get('reports')
  reportsMap(@Query() query: OpenDataPaginationQueryDto) {
    const limit = Math.min(query.limit ?? 100, OPEN_DATA_MAX_PAGE_LIMIT);
    return this.reports.findPublicMap(limit);
  }

  @Get('export')
  @Header('Content-Type', 'application/json')
  @Header(
    'Content-Disposition',
    'attachment; filename="ecobogota-open-data.json"',
  )
  async export(@Query() query: OpenDataPaginationQueryDto) {
    const limit = query.limit ?? OPEN_DATA_DEFAULT_LIMIT;
    const [dashboard, points, recyclers, reports] = await Promise.all([
      this.analytics.publicDashboard(),
      this.points.findAll(
        undefined,
        undefined,
        undefined,
        1,
        limit,
        OPEN_DATA_MAX_PAGE_LIMIT,
      ),
      this.recyclers.findVerified(
        undefined,
        1,
        limit,
        OPEN_DATA_MAX_PAGE_LIMIT,
      ),
      this.reports.findPublicMap(
        Math.min(query.limit ?? 100, OPEN_DATA_MAX_PAGE_LIMIT),
      ),
    ]);
    return {
      exportedAt: new Date().toISOString(),
      dashboard,
      points,
      recyclers,
      reports,
    };
  }

  @Get('export/points.csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="ecobogota-puntos.csv"')
  async exportPointsCsv() {
    const points = await this.loadExportPoints();
    const header =
      'id,name,slug,address,latitude,longitude,hours,materials,category';
    const lines = points.map((p) =>
      [
        p.id,
        csvEscape(p.name),
        p.slug,
        csvEscape(p.address),
        p.latitude,
        p.longitude,
        csvEscape(p.hours),
        csvEscape(p.materials.join('|')),
        csvEscape(p.category),
      ].join(','),
    );
    return [header, ...lines].join('\n');
  }

  /** Ally-friendly GeoJSON (QGIS / uMap / Leaflet). */
  @Get('export/points.geojson')
  @Header('Content-Type', 'application/geo+json; charset=utf-8')
  @Header(
    'Content-Disposition',
    'attachment; filename="ecobogota-puntos.geojson"',
  )
  async exportPointsGeoJson() {
    const points = await this.loadExportPoints();
    return pointsToGeoJson(points);
  }

  private async loadExportPoints() {
    const result = await this.points.findAll(
      undefined,
      undefined,
      undefined,
      1,
      OPEN_DATA_MAX_CSV_ROWS,
      OPEN_DATA_MAX_CSV_ROWS,
    );
    const rows = result.data ?? result;
    return Array.isArray(rows) ? rows : [];
  }
}

function csvEscape(value: string) {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
