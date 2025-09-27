import type { FC } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface MissionReportProps {
  report: string;
}

const MissionReport: FC<MissionReportProps> = ({ report }) => {
  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Astronaut's Report</CardTitle>
        <CardDescription>
          A summary of the latest wellbeing analysis.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-64 w-full rounded-md border p-4">
          <div className="whitespace-pre-wrap font-body text-sm text-justify">{report}</div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default MissionReport;
