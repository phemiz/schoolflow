import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table"; // Mock import, will create simple table

// Simplified Table components for manual creation if ShadCN CLI fails
const TableComponent = ({ children }: { children: React.ReactNode }) => <div className="w-full overflow-auto"><table className="w-full caption-bottom text-sm">{children}</table></div>
const TableHeaderComponent = ({ children }: { children: React.ReactNode }) => <thead className="[&_tr]:border-b">{children}</thead>
const TableBodyComponent = ({ children }: { children: React.ReactNode }) => <tbody className="[&_tr:last-child]:border-0">{children}</tbody>
const TableRowComponent = ({ children }: { children: React.ReactNode }) => <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">{children}</tr>
const TableHeadComponent = ({ children }: { children: React.ReactNode }) => <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0">{children}</th>
const TableCellComponent = ({ children }: { children: React.ReactNode }) => <td className="p-4 align-middle [&:has([role=checkbox])]:pr-0">{children}</td>

interface TimetableEntry {
    day: string;
    startTime: string;
    endTime: string;
    subject: string;
    teacher?: string;
    room?: string;
}

interface TimetableDisplayProps {
    entries: TimetableEntry[];
}

export const TimetableDisplay = ({ entries }: TimetableDisplayProps) => {
    // Group by Day? Or just list? 
    // Usually timetable is a grid. For simplicity, listing for now or simple grouping.

    // Sort logic: Monday first, then time
    const daysOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const sortedEntries = [...entries].sort((a, b) => {
        const dayDiff = daysOrder.indexOf(a.day) - daysOrder.indexOf(b.day);
        if (dayDiff !== 0) return dayDiff;
        return a.startTime.localeCompare(b.startTime);
    });

    return (
        <div className="rounded-md border">
            <TableComponent>
                <TableHeaderComponent>
                    <TableRowComponent>
                        <TableHeadComponent>Day</TableHeadComponent>
                        <TableHeadComponent>Time</TableHeadComponent>
                        <TableHeadComponent>Subject</TableHeadComponent>
                        <TableHeadComponent>Room</TableHeadComponent>
                    </TableRowComponent>
                </TableHeaderComponent>
                <TableBodyComponent>
                    {sortedEntries.map((entry, index) => (
                        <TableRowComponent key={index}>
                            <TableCellComponent>{entry.day}</TableCellComponent>
                            <TableCellComponent>{entry.startTime} - {entry.endTime}</TableCellComponent>
                            <TableCellComponent className="font-medium">{entry.subject}</TableCellComponent>
                            <TableCellComponent>{entry.room || 'TBA'}</TableCellComponent>
                        </TableRowComponent>
                    ))}
                </TableBodyComponent>
            </TableComponent>
        </div>
    );
};
