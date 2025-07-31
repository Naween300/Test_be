'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MoreHorizontal, Plus } from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';

interface DataItem {
  id: string;
  header: string;
  sectionType: string;
  status: 'In Progress' | 'Done' | 'Pending';
  target: number;
  limit: number;
  reviewer: string;
}

interface DataTableProps {
  data: DataItem[];
}

const sampleData: DataItem[] = [
  {
    id: '1',
    header: 'Cover page',
    sectionType: 'Cover page',
    status: 'In Progress',
    target: 18,
    limit: 5,
    reviewer: 'Eddie Lake'
  },
  {
    id: '2',
    header: 'Table of contents',
    sectionType: 'Table of contents',
    status: 'Done',
    target: 29,
    limit: 24,
    reviewer: 'Eddie Lake'
  },
  {
    id: '3',
    header: 'Executive summary',
    sectionType: 'Narrative',
    status: 'Done',
    target: 10,
    limit: 13,
    reviewer: 'Eddie Lake'
  }
];

export function DataTable({ data = sampleData }: DataTableProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Project Overview</CardTitle>
            <CardDescription>
              Track progress across different project sections
            </CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Section
            </Button>
            <Button variant="outline" size="sm">
              Customize Columns
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="outline" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="outline">Outline</TabsTrigger>
            <TabsTrigger value="performance">
              Past Performance
              <Badge variant="secondary" className="ml-2">3</Badge>
            </TabsTrigger>
            <TabsTrigger value="personnel">
              Key Personnel
              <Badge variant="secondary" className="ml-2">2</Badge>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="outline" className="mt-4">
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]"></TableHead>
                    <TableHead>Header</TableHead>
                    <TableHead>Section Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Target</TableHead>
                    <TableHead className="text-right">Limit</TableHead>
                    <TableHead>Reviewer</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="w-4 h-4 border border-muted-foreground rounded"></div>
                      </TableCell>
                      <TableCell className="font-medium">{item.header}</TableCell>
                      <TableCell className="text-muted-foreground">{item.sectionType}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={
                            item.status === 'Done' ? 'default' : 
                            item.status === 'In Progress' ? 'secondary' : 
                            'outline'
                          }
                          className={
                            item.status === 'Done' ? 'bg-green-100 text-green-700 border-green-200' :
                            item.status === 'In Progress' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                            ''
                          }
                        >
                          {item.status === 'Done' && '● '}
                          {item.status === 'In Progress' && '◐ '}
                          {item.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">{item.target}</TableCell>
                      <TableCell className="text-right">{item.limit}</TableCell>
                      <TableCell>{item.reviewer}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>Edit</DropdownMenuItem>
                            <DropdownMenuItem>Duplicate</DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600">
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
          
          <TabsContent value="performance" className="mt-4">
            <div className="flex items-center justify-center h-32 text-muted-foreground">
              Past Performance data will be displayed here
            </div>
          </TabsContent>
          
          <TabsContent value="personnel" className="mt-4">
            <div className="flex items-center justify-center h-32 text-muted-foreground">
              Key Personnel information will be displayed here
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}