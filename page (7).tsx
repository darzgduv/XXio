
'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowUp, ArrowDown, History } from 'lucide-react';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from '@/components/ui/chart';
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  ReferenceLine,
} from 'recharts';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { doc, onSnapshot } from "firebase/firestore";

type CandlestickData = {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
};

// Function to generate candlestick data based on admin control
const generateCandle = (previousClose: number, direction: 'up' | 'down' | 'random'): CandlestickData => {
    const open = previousClose;
    let close;
    const fluctuation = Math.random() * 5;

    switch (direction) {
        case 'up':
            close = open + fluctuation;
            break;
        case 'down':
            close = open - fluctuation;
            break;
        case 'random':
        default:
            close = open + (Math.random() - 0.5) * 5;
            break;
    }
    
    const high = Math.max(open, close) + Math.random() * 2;
    const low = Math.min(open, close) - Math.random() * 2;
    const time = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    return { time, open, high, low, close };
};


const chartConfig = {
  value: {
    label: 'Price',
  },
  desktop: {
    label: 'Desktop',
    color: 'hsl(var(--chart-1))',
  },
} satisfies ChartConfig;


export default function TradePage() {
    const [data, setData] = useState<CandlestickData[]>([]);
    const [countdown, setCountdown] = useState(5);
    const [amount, setAmount] = useState('100');
    const [position, setPosition] = useState<'up' | 'down' | null>(null);
    const [adminControl, setAdminControl] = useState<{ direction: 'up' | 'down' | 'random' }>({ direction: 'random' });
    const { toast } = useToast();
    const intervalRef = useRef<NodeJS.Timeout>();
    const countdownIntervalRef = useRef<NodeJS.Timeout>();

    useEffect(() => {
        const unsub = onSnapshot(doc(db, "tradeControl", "candle"), (doc) => {
            const data = doc.data() as { direction: 'up' | 'down' | 'random' } | undefined;
            if (data) {
                setAdminControl(data);
            }
        });
        return () => unsub();
    }, []);

    const domain = useMemo(() => {
        if (data.length === 0) return [0, 100];
        const values = data.flatMap(d => [d.low, d.high]);
        return [Math.min(...values) - 5, Math.max(...values) + 5];
    }, [data]);

    const resetCountdown = () => {
        if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
        setCountdown(5);
        countdownIntervalRef.current = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) {
                    return 5;
                }
                return prev - 1;
            });
        }, 1000);
    };

    useEffect(() => {
        // Initialize with some data
        const initialData: CandlestickData[] = [];
        let lastClose = 100;
        for (let i = 0; i < 20; i++) {
            const newCandle = generateCandle(lastClose, 'random');
            initialData.push(newCandle);
            lastClose = newCandle.close;
        }
        setData(initialData);

        // Function to add new data and handle trades
        const addNewData = () => {
            setData(currentData => {
                const lastCandle = currentData[currentData.length - 1] ?? { close: 100 };
                const newCandle = generateCandle(lastCandle.close, adminControl.direction);

                if (position) {
                    const isWin = (position === 'up' && newCandle.close > lastCandle.close) ||
                                  (position === 'down' && newCandle.close < lastCandle.close);
                    
                    toast({
                        title: isWin ? 'لقد ربحت!' : 'لقد خسرت!',
                        description: `كان اتجاهك ${position === 'up' ? 'صعود' : 'هبوط'}. لقد ${isWin ? 'ربحت' : 'خسرت'} ${amount}$`,
                        variant: isWin ? 'default' : 'destructive',
                    });
                    setPosition(null); 
                }

                return [...currentData.slice(1), newCandle];
            });
            resetCountdown();
        };

        intervalRef.current = setInterval(addNewData, 5000);
        resetCountdown();

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
            if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
        };
    }, [position, amount, toast, adminControl]);
    
    const handleTrade = (direction: 'up' | 'down') => {
        if (position) {
            toast({
                variant: 'destructive',
                title: 'خطأ',
                description: 'لديك صفقة مفتوحة بالفعل.',
            });
            return;
        }
        
        const numericAmount = parseFloat(amount);
        if (isNaN(numericAmount) || numericAmount <= 0) {
             toast({
                variant: 'destructive',
                title: 'خطأ',
                description: 'الرجاء إدخال مبلغ صحيح.',
            });
            return;
        }
        
        setPosition(direction);
        toast({
            title: 'تم وضع الصفقة!',
            description: `لقد وضعت صفقة بمبلغ ${amount}$ على اتجاه ${direction === 'up' ? 'الصعود' : 'الهبوط'}.`,
        });
    };


  return (
    <div className="flex flex-col h-full gap-4 p-4" dir="rtl">
        <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">تداول عالمي</h1>
            <Button variant="outline" size="icon">
                <History className="h-4 w-4" />
            </Button>
        </div>

        <Card className="flex-1 min-h-[300px] lg:min-h-0 bg-card/80">
            <CardContent className="p-0 h-full">
                 <ChartContainer config={chartConfig} className="w-full h-full">
                    <BarChart
                        data={data}
                        margin={{ top: 20, right: 20, left: -20, bottom: 5 }}
                    >
                        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsl(var(--border)/0.5)" />
                        <XAxis dataKey="time" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickLine={false} axisLine={false} />
                        <YAxis type="number" domain={domain} orientation="right" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickLine={false} axisLine={false} />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent hideLabel />}
                        />
                        {data.map((entry, index) => (
                           <ReferenceLine key={index} x={entry.time} stroke="hsl(var(--border)/0.5)" />
                        ))}

                        {data.map((d, i) => (
                           <Bar
                                key={i}
                                dataKey="value" // This is a placeholder
                                fill={d.close >= d.open ? 'hsl(var(--primary))' : 'hsl(var(--destructive))'}
                                shape={<CandleStick data={d} />}
                                data={[{value: [d.open, d.close, d.high, d.low]}]}
                           />
                        ))}
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>

        <Card className="bg-card/80">
            <CardContent className="p-4 flex flex-col lg:flex-row items-center gap-4">
                <div className="grid gap-2 flex-1 w-full lg:w-auto">
                    <Label htmlFor="amount">المبلغ</Label>
                    <Input id="amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="أدخل المبلغ" />
                </div>
                 <div className="grid gap-2 text-center">
                    <Label>الوقت المتبقي</Label>
                    <div className="text-2xl font-bold text-primary">{`00:0${countdown}`}</div>
                </div>
                <div className="flex items-center gap-2 w-full lg:w-auto">
                    <Button
                      size="lg"
                      className="flex-1 bg-green-500 hover:bg-green-600 text-white shadow-lg shadow-green-500/20"
                      onClick={() => handleTrade('up')}
                      disabled={!!position}
                    >
                        <ArrowUp className="mr-2 h-5 w-5" />
                        صعود
                    </Button>
                    <Button
                      size="lg"
                      className="flex-1 bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20"
                      onClick={() => handleTrade('down')}
                      disabled={!!position}
                    >
                        <ArrowDown className="mr-2 h-5 w-5" />
                        هبوط
                    </Button>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}

// Custom shape for the candlestick
const CandleStick = (props: any) => {
    const { x, y, width, height, payload } = props;
    
    if (!payload || !payload.value || !Array.isArray(payload.value)) {
        return null;
    }
    const [open, close, high, low] = payload.value;

    const isUp = close >= open;
    const fill = isUp ? 'hsl(var(--primary))' : 'hsl(var(--destructive))';
    const bodyY = isUp ? y + height : y;
    const bodyHeight = height;

    const wickX = x + width / 2;
    
    const ratio = Math.abs(height / (open - close)) || 1;

    const highY = bodyY - (high - Math.max(open,close)) * ratio;
    const lowY = bodyY + bodyHeight + (Math.min(open,close) - low) * ratio;

    return (
        <g stroke={fill} fill={fill} strokeWidth={1.5}>
            <path
                d={`
                    M ${wickX},${highY}
                    L ${wickX},${lowY}
                `}
            />
            <path
                d={`
                    M ${x},${y}
                    L ${x + width},${y}
                    L ${x + width},${y + height}
                    L ${x},${y + height}
                    L ${x},${y}
                `}
                className={isUp ? "shadow-[0_0_8px_hsl(var(--primary))]" : "shadow-[0_0_8px_hsl(var(--destructive))]"}
            />
        </g>
    );
};
