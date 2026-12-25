import { Button } from "@/components/ui/button"
import { DirectionProvider } from "@/components/ui/direction"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const FRAME_ITEMS = [
  { value: "earth", label: "المرجع السطحي الأرضي" },
  { value: "geo", label: "المرجع الجيومركزي" },
  { value: "helio", label: "المرجع الهيليومركزي" },
]

export function RtlOverlayCheck() {
  return (
    <DirectionProvider direction="rtl">
      <TooltipProvider delay={0}>
        <div className="flex flex-wrap items-center gap-3">
          <Popover>
            <PopoverTrigger
              render={<Button variant="outline" className="min-h-11 px-4" />}
            >
              فتح البطاقة
            </PopoverTrigger>
            <PopoverContent align="start">
              <PopoverHeader>
                <PopoverTitle>تنبيه مرجعي</PopoverTitle>
                <PopoverDescription>
                  القوة الوحيدة المؤثرة في السقوط الحر هي الثقل.
                </PopoverDescription>
              </PopoverHeader>
            </PopoverContent>
          </Popover>

          <Tooltip>
            <TooltipTrigger
              render={<Button variant="outline" className="min-h-11 px-4" />}
            >
              تلميح سريع
            </TooltipTrigger>
            <TooltipContent>الوحدة الدولية للسرعة هي m/s</TooltipContent>
          </Tooltip>

          <Select defaultValue="earth" items={FRAME_ITEMS}>
            <SelectTrigger
              aria-label="اختيار المرجع"
              className="min-h-11 w-56 rounded-md border border-input px-3"
            >
              <SelectValue placeholder="اختر المرجع" />
            </SelectTrigger>
            <SelectContent align="start" sideOffset={6}>
              {FRAME_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Sheet>
            <SheetTrigger
              render={<Button variant="outline" className="min-h-11 px-4" />}
            >
              فتح اللوحة
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>قائمة الأنماط</SheetTitle>
                <SheetDescription>
                  تتحرك اللوحة الجانبية داخل صفحة عربية دون فيض أفقي.
                </SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>
        </div>
      </TooltipProvider>
    </DirectionProvider>
  )
}
