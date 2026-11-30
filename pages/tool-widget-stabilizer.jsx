import React from 'react';
import WidgetPage, { widgetPageData } from '../landing/calc-widget-page/WidgetPage.jsx';

// /tools/pool-stabilizer-calculator-widget: the stabilizer calculator's widget page (Part 4 of the owner's brief of
// 2026-11-29), on the widget pages' one layout (landing/calc-widget-page/WidgetPage.jsx). Pre-rendered.
export const structuredData = widgetPageData('stabilizer');

export default function ToolWidgetStabilizerPage() {
  return <WidgetPage calc="stabilizer" />;
}
