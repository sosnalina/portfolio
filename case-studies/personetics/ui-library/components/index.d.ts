/** One past or upcoming transaction: logo, date, merchant, account, amount. */
export interface TransactionRowProps {
  /** Merchant logo URL. The consumer provides it; without one the logo shows as an empty beige square. */
  logoSrc?: string;
  logoAlt?: string;
  /** Payment date, already formatted (e.g. "12/04"). */
  date?: string;
  /** Show the date line. Default true; false for month summaries (category page: month · how it compared · total). Figma: Date. */
  showDate?: boolean;
  /** Merchant or subscription name. */
  merchant: string;
  /** Paying account, name and masked number (e.g. "Visa gold ****1234"). */
  account: string;
  /** Amount, already formatted with its currency (e.g. "$1.00"). */
  amount: string;
}
/** A titled list of Transaction rows. Same component for past and upcoming; only the title changes. */
export interface TransactionTableProps {
  /** Text: H3 (e.g. "Recent charges:", "Expected payments:"). */
  title: string;
  rows: TransactionRowProps[];
}
/** Builds a Transaction row element. */
export declare function TransactionRow(props: TransactionRowProps): HTMLElement;
/** Builds a Transaction table element. */
export declare function TransactionTable(props: TransactionTableProps): HTMLElement;
/** One account in the Account selector: account visual, name, masked number, aggregate label and amount. */
export interface AccountTileProps {
  /** Card image or account icon URL. The consumer provides it; without one the visual shows as an empty beige block. */
  visualSrc?: string;
  visualAlt?: string;
  /** Account name (e.g. "Debit Card"). */
  name: string;
  /** Masked account number (e.g. "**** **** **** 1244"). */
  number: string;
  /** What the aggregate is; follows the insight (e.g. "Total payment:", "Total purchases:"). */
  aggregateLabel: string;
  /** The aggregate, already formatted with its currency (e.g. "$1.00"). */
  aggregateAmount: string;
}
/** Builds an Account tile element. */
export declare function AccountTile(props: AccountTileProps): HTMLElement;
/** Shows which card of a carousel is in view: the active page as a pill, the rest as dots. */
export interface PagerProps {
  /** Number of pages. */
  count: number;
  /** Index of the page in view, from 0. */
  active?: number;
}
/** Builds a Pager element. */
export declare function Pager(props: PagerProps): HTMLElement;
/** The account tile(s) the insight is about; a Pager follows when there is more than one. */
export interface AccountSelectorProps {
  /** One Account tile per account. A single account shows its tile and no pager. */
  accounts: AccountTileProps[];
  /** Index of the account in view, from 0. */
  active?: number;
}
/** Builds an Account selector element. */
export declare function AccountSelector(props: AccountSelectorProps): HTMLElement;
/** One figure with its label, optionally with an icon above. */
export interface DataBlockProps {
  /** The figure, already formatted (e.g. "$ 6000.00"). */
  amount: string;
  /** What the figure is (e.g. "Avg. amount paid"). */
  label: string;
  /** Show the icon (Figma: Icon property). Default true. */
  icon?: boolean;
  /** Merchant logo or category icon URL. The consumer provides it; without one a grey placeholder square shows. */
  iconSrc?: string;
  iconAlt?: string;
  /** Amount colour, the legend for its mark in the chart: "accent" (default; Avg. lowest spend), "red" (Avg. highest
   *  spend) or "black" (primary black; Freed since watching, the hatch). */
  amountColor?: "accent" | "red" | "black";
}
/** Builds a Data block element. */
export declare function DataBlock(props: DataBlockProps): HTMLElement;
/** 1, 2 or 3 Data blocks side by side, a vertical line between each. */
export interface DataBlocksProps {
  /** 1–3 blocks; extra ones are dropped. */
  blocks: DataBlockProps[];
  /** Show icons on all blocks (Figma: Icon On/Off). Default true. */
  icon?: boolean;
}
/** Builds a Data blocks element. */
export declare function DataBlocks(props: DataBlocksProps): HTMLElement;
/** The insight's top: H1 headline, with optional body text below. */
export interface HeroBlockProps {
  /** The conclusion, in words (Text: H1). */
  headline: string;
  /** Optional supporting text (Text: body). Omit to hide it (Figma: Body property off). */
  body?: string;
}
/** Builds a Hero block element. */
export declare function HeroBlock(props: HeroBlockProps): HTMLElement;
/** Back to the previous screen. */
export interface BackButtonProps {
  onClick?: () => void;
  /** Accessible name. Default "Back". */
  label?: string;
}
/** Builds a Back button element. */
export declare function BackButton(props?: BackButtonProps): HTMLElement;
/** Top of a page: back button and the page title. */
export interface PageHeaderProps {
  /** On an insight: the insight header, the teaser header word for word. On the inbox: "Insights". */
  title: string;
  /** Back button on or off. Default true. Off on a top-level page, e.g. "Money Mind" on the main dashboard. */
  back?: boolean;
  onBack?: () => void;
  /** "cancel" link on the right. Default false. On in flows that can be left (Pocket money intro and setup). */
  cancel?: boolean;
  /** Default "cancel". */
  cancelLabel?: string;
  onCancel?: () => void;
  /** View and edit mode on one page (7 Dec): back and cancel both in the DOM; class pui-page-header--editing shows cancel. Set by Page. */
  editable?: boolean;
  /** Start in edit mode (with editable). */
  editing?: boolean;
}
/** Builds a Page header element (was Insight header). */
export declare function PageHeader(props: PageHeaderProps): HTMLElement;
/** One month in the Month picker. */
export interface MonthTabProps { month: string; active?: boolean; onSelect?: () => void; }
export declare function MonthTab(props: MonthTabProps): HTMLElement;
/** 2 to 6 months sharing the width; one is active. */
export interface MonthPickerProps {
  /** 2–6 labels (e.g. ["Feb","Mar","Apr"]); extra ones are dropped. */
  months: string[];
  /** Index of the active month, from 0. */
  active?: number;
  onChange?: (index: number) => void;
}
export declare function MonthPicker(props: MonthPickerProps): HTMLElement;
/** One bar of a bar chart. */
export interface BarProps {
  /** "primary" (blue: the active month, or In) or "secondary" (grey). */
  style?: "primary" | "secondary";
  /** Height in px: the data value, already scaled. */
  height: number;
  /** Accessible name (e.g. "Feb"). */
  label?: string;
}
export declare function Bar(props: BarProps): HTMLElement;
/** Bar chart with its month picker. Its height follows the tallest bar. */
export interface BarChartProps {
  type?: "single" | "double";
  /** 2–6 months. Single: { month, value }. Double: { month, in, out }. Values are px heights, already scaled. */
  data: Array<{ month: string; value?: number; in?: number; out?: number }>;
  active?: number;
  onChange?: (index: number) => void;
  /** Optional Data blocks for the selected month, shown inside the chart above the bars (Figma: Data blocks on). */
  dataBlocks?: DataBlocksProps;
}
export declare function BarChart(props: BarChartProps): HTMLElement;
/** Text part of every teaser. */
export interface TeaserTextProps {
  /** Already formatted (e.g. "17 May 2024"). */
  date: string;
  /** 1 line; carries over word for word as the insight header. Max 28 characters. */
  header: string;
  /** Up to 3 lines; cut after 3. */
  body: string;
}
export declare function TeaserText(props: TeaserTextProps): HTMLElement;
/** Two labelled horizontal bars; the first is the current value. */
export interface BarCompareProps {
  /** 2 rows; extra ones are dropped. value = bar length in px, already scaled. */
  rows: Array<{ label: string; value: number }>;
}
export declare function BarCompare(props: BarCompareProps): HTMLElement;
/** Five months, one bar each; the last month is current. */
export interface MiniBarChartProps {
  /** The last 5 are shown. value = bar height in px, already scaled (max 78). */
  data: Array<{ month: string; value: number }>;
}
export declare function MiniBarChart(props: MiniBarChartProps): HTMLElement;
/** Illustration for the two-column teaser. The consumer provides it; without one a beige block holds the place. */
export interface TeaserImageProps { src?: string; alt?: string; }
export declare function TeaserImage(props: TeaserImageProps): HTMLElement;
/** Inbox (feed) teaser card. */
export interface InboxTeaserProps extends TeaserTextProps {
  /** "one" (default): text, then visual. "two": text left, image right. */
  layout?: "one" | "two";
  /** One column: a BarCompare, DataBlocks (max 2) or MiniBarChart element. */
  visual?: HTMLElement;
  /** Two column: the image URL. */
  imageSrc?: string;
  imageAlt?: string;
}
export declare function InboxTeaser(props: InboxTeaserProps): HTMLElement;
/** Dashboard teaser (8 Dec): Teaser text + visual (117.18 × 166) side by side, no card; on the Dashboard insights box. */
export interface DashboardTeaserProps extends TeaserTextProps {
  /** The illustration for the visual area; empty = dashed outline. */
  visual?: HTMLElement;
}
export declare function DashboardTeaser(props: DashboardTeaserProps): HTMLElement;
/** Dashboard insights box (8 Dec): grey top of the main dashboard; Status bar on it, title, teaser gallery, Pager. */
export interface DashboardInsightsBoxProps {
  /** Default "Money Mind". */
  title?: string;
  /** One Dashboard teaser each; one shown at a time. Pager only with 2+. */
  teasers: DashboardTeaserProps[];
  /** Index of the teaser shown. Default 0. */
  active?: number;
}
export declare function DashboardInsightsBox(props: DashboardInsightsBoxProps): HTMLElement;

/** Dashboard tracker card: icon + name, headline (3 lines), the tracker's visual edge to edge. 250 × 366. */
export interface TrackerCardProps {
  /** Tracker name, beside the icon ("Look ahead", "Balance monitor"). */
  name: string;
  /** Up to 3 lines; cut after 3. */
  headline: string;
  /** The tracker's visual, 250 × 204 (e.g. a Look ahead or Balance monitor visual). Without one a beige block holds the place. */
  visual?: HTMLElement;
  /** Icon asset name. Default: the tracker's own icon, by name; the template icon if it has none yet. */
  icon?: IconName;
  /** Optional icon SVG markup (16 × 16, stroke currentColor), instead of an icon asset. */
  iconSvg?: string;
}
export declare function TrackerCard(props: TrackerCardProps): HTMLElement;

/** One day in the Look ahead calendar. Figma: Look ahead / Calendar day (State × Event × Range). */
export interface LookAheadCalendarDayProps {
  date: string | number;
  /** "default", "today" (accent cell) or "muted" (past days, other month). */
  state?: "default" | "today" | "muted";
  /** Any event turns the cell dark with a + or − mark. */
  event?: "none" | "income" | "expense";
  /** Tight days. A run inside one week: start … middle … end. A run crossing a week ends that row with "end" and starts the next row with "start". */
  range?: "none" | "start" | "middle" | "end";
}
export declare function LookAheadCalendarDay(props: LookAheadCalendarDayProps): HTMLElement;
/** Labels of the key under the calendar. Default: Income / Expenses / Tight. */
export interface LookAheadLegendProps { incomeLabel?: string; expenseLabel?: string; tightLabel?: string; }
/** The Look ahead tracker's visual (the calendar with its legend), 250 × 204, for TrackerCard's visual. */
export interface LookAheadVisualProps {
  /** 4 weeks of 7 days; extra ones are dropped. */
  weeks: LookAheadCalendarDayProps[][];
  /** Weekday letters, Sunday first by default. */
  weekdays?: string[];
  legend?: LookAheadLegendProps;
}
export declare function LookAheadVisual(props: LookAheadVisualProps): HTMLElement;

/** The Balance monitor tracker's visual, 250 × 204, for TrackerCard's visual. The chart is a fixed picture copied from Figma; the amounts and labels are props. */
export interface BalanceMonitorVisualProps {
  /** Amount after "Current Balance:" (bank data), e.g. "$1,245.76". */
  balance: string;
  /** Amount after "Committed:" (bank data), e.g. "$1,095.09". */
  committed: string;
  /** Defaults: "Current Balance:", "Committed:", "Today". */
  balanceLabel?: string;
  committedLabel?: string;
  todayLabel?: string;
}
export declare function BalanceMonitorVisual(props: BalanceMonitorVisualProps): HTMLElement;

/** Button, 70 tall, fills its container's width. For pages that do not scroll. Figma: Button 442:2754. */
export interface ButtonProps {
  /** One line. Default "Set up a grocery budget". */
  label?: string;
  /** "filled" (default: accent, white label) or "outline" (white, accent border and label: a second action). */
  style?: "filled" | "outline";
  onClick?: (e: MouseEvent) => void;
  /** Grey box, muted label, not clickable (29 Dec). Change it later with button.disabled. */
  disabled?: boolean;
}
export declare function Button(props?: ButtonProps): HTMLElement;
/** A Button on a white fade, 428 × 122, for pages that scroll; the page pins it to the bottom. Figma: Button / Floating 442:2758 (Style as Button). */
export declare function ButtonFloating(props?: ButtonProps): HTMLElement;

/** Phone status bar, copied as drawn from Figma (device artwork, not tokenized). 428 × 48. */
export interface StatusBarProps {}
export declare function StatusBar(props?: StatusBarProps): HTMLElement;
/** Push notification (8 Dec): iOS lock-screen notification, device artwork copied as drawn. */
export interface PushNotificationProps {
  /** Fixed. Default "TaleBank • Money Mind". */
  title?: string;
  /** Default "34m ago". */
  time?: string;
  /** Copy; 3 lines on the drawing. Inter (the page loads Inter 400 and 500). */
  body: string;
}
export declare function PushNotification(props: PushNotificationProps): HTMLElement;
/** Lock screen (8 Dec): 428 × 926, corners radius-screen; device artwork with one Push notification. */
export interface LockScreenProps {
  /** The wallpaper photo (asset Wallpapers/lock-screen-wallpaper.jpg), shown at 20% over #353535. None = dark ground. */
  wallpaperSrc?: string;
  notification: PushNotificationProps;
}
export declare function LockScreen(props: LockScreenProps): HTMLElement;

/** The bank app's bottom nav, copied as drawn from Figma (host-app artwork; icon and label colours on tokens). 428 × 86.
 *  Static picture: nothing clickable. Dashboards only. Scroll hide/show is applied by the page. */
export interface NavProps {}
export declare function Nav(props?: NavProps): HTMLElement;

/** The six spending categories (Hadar, 30 Nov). Each has a Category icon asset. */
export type Category = "Groceries" | "Dining" | "Transportation" | "Utilities" | "Entertainment" | "Healthcare";
/** Trackers that have an icon asset. */
export type TrackerIcon = "Look ahead" | "Spending watch" | "Saving goal" | "Pocket money";
/** Pocket money settings that have an icon asset. */
export type SettingIcon = "Set and forget" | "Loose cents" | "Spending watch bonus";
/** Icon asset names: chevron, plus, the six categories, the tracker and setting icons, and the Budget setup card's feedback icons. */
export type IconName = "chevron" | "plus" | Category | TrackerIcon | SettingIcon | "check-verified" | "info-hexagon";
export declare const categories: Category[];
export declare const trackerIcons: TrackerIcon[];
export declare const settingIcons: SettingIcon[];
/** One icon asset as an element. Line icon; its colour is currentColor, set by the parent. size: the box in px (24 default for categories). */
export declare function Icon(props: { name: IconName; size?: number }): HTMLElement;

/** Accent square with one white icon. Figma: Icon button 429:2448. */
export interface IconButtonProps {
  /** "large" (36, plus; default) or "small" (17, chevron). */
  size?: "large" | "small";
  /** Swap the icon. Default plus (large) or chevron (small). */
  icon?: IconName;
  /** Accessible name. */
  label?: string;
  onClick?: (e: MouseEvent) => void;
}
export declare function IconButton(props?: IconButtonProps): HTMLElement;

/** Spent so far of the budget, with 5 week markers; fills its container's width. Figma: Progress bar 436:2537. */
export interface ProgressBarProps {
  /** Share spent, 0–1 (the fill width). */
  value: number;
  label?: string;
}
export declare function ProgressBar(props: ProgressBarProps): HTMLElement;

/** On/off switch, 38 × 20. Figma: Toggle 445:2796. */
export interface ToggleProps {
  /** Default true. */
  on?: boolean;
  label?: string;
  onChange?: (on: boolean) => void;
}
export declare function Toggle(props?: ToggleProps): HTMLElement;

/** One month of the Spending chart: a grey bar on the baseline and the month under it. Figma: Chart / Month 414:2508. */
export interface ChartMonthProps {
  month: string;
  /** The bar, in px. */
  barHeight: number;
  /** Px from the baseline to the budget: the semi-black hatch shows above a bar under it. 0 or absent: off. */
  freedUp?: number;
}
export declare function ChartMonth(props: ChartMonthProps): HTMLElement;

/** Six months of spending in one category, with reference lines across the bars (red = avg. highest, accent = avg. lowest). Figma: Spending chart 442:2805. */
export interface SpendingChartProps {
  /** Up to 6, oldest first. value in money; freedUp: false to hide the hatch on a month under the budget. */
  months: { month: string; value: number; freedUp?: boolean }[];
  /** Avg. highest spend: red dotted line. */
  highest?: number;
  /** Avg. lowest spend: accent dotted line. */
  lowest?: number;
  /** The budget, once set (Category page, set): months under it show Freed up up to its height. No line. */
  planned?: number;
  /** The slider's amount (Manage your spending): solid black line. */
  amount?: number;
  /** The value at the top of the bar area. Default: the largest value or line. */
  max?: number;
  /** Default true. */
  lines?: boolean;
  /** Px, labels included. Default 108; taller for Budget setup. */
  height?: number;
  /** On an editable page with both planned and amount (7 Dec): false shows Freed up only, true the Amount line only. motion.chartIn / chartOut fade between them. */
  edit?: boolean;
  ariaLabel?: string;
}
export declare function SpendingChart(props: SpendingChartProps): HTMLElement;

/** The one insight on top of a tracker page. Figma: Tracker insight box 438:2742 (Off: 438:2735). */
export interface TrackerInsightBoxProps {
  /** Text: H3. */
  header: string;
  /** Text: teaser body, one line, with the arrow after it. */
  body: string;
  /** Default true: Icon button Small after the body. */
  arrow?: boolean;
  arrowLabel?: string;
  onArrow?: (e: MouseEvent) => void;
  /** Any element (a Slot in Figma). Fills the width. */
  visual?: HTMLElement;
  /** Default true. false: the visual runs to the bottom edge (e.g. a line chart). */
  bottomPadding?: boolean;
}
export declare function TrackerInsightBox(props: TrackerInsightBoxProps): HTMLElement;

/** One category on a budget tracker page; always 120 tall. Figma: Category row 436:2547. */
export interface CategoryRowProps {
  /** "watched" (default) or "notWatched". */
  state?: "watched" | "notWatched";
  /** Picks the icon. */
  category: Category;
  /** Default: the category. */
  name?: string;
  /** Watched: the amount spent, formatted (e.g. "$800"). */
  amount?: string;
  /** Watched: share of the budget spent, 0–1. */
  progress?: number;
  progressLabel?: string;
  /** One line (content guide: 33 watched, 26 not watched). */
  meta: string;
  /** Not watched: the add button. */
  onAdd?: (e: MouseEvent) => void;
  addLabel?: string;
  /** The whole row opens the category page. */
  onClick?: (e: MouseEvent) => void;
}
export declare function CategoryRow(props: CategoryRowProps): HTMLElement;

/** Title and Category rows, gaps 24. Watched rows first. Figma: Category list 437:2596. */
export interface CategoryListProps {
  /** Default "Top spending categories". */
  title?: string;
  rows: CategoryRowProps[];
}
export declare function CategoryList(props: CategoryListProps): HTMLElement;

/** Switches categories at the top of a category page. Figma: Category tag 442:2751. */
export interface CategoryTagProps {
  category: Category;
  /** Default: the category name. */
  label?: string;
  /** "set" (default, filled) or "notSet" (outlined). */
  budget?: "set" | "notSet";
  /** Shows the icon and turns blue. */
  selected?: boolean;
  onClick?: (e: MouseEvent) => void;
}
export declare function CategoryTag(props: CategoryTagProps): HTMLElement;

/** The budget amount slider, static (range, step and live dragging not decided). Figma: Amount slider 447:2883. */
export interface AmountSliderProps {
  /** Share of the track, 0–1. */
  value: number;
  /** The amount in the tooltip, formatted (e.g. "$500.00"). */
  label: string;
  /** "normal" (default, accent) or "off" (light red: outside the reasonable range). */
  zone?: "normal" | "off";
  /** Knob ring and shadow. */
  dragging?: boolean;
}
export declare function AmountSlider(props: AmountSliderProps): HTMLElement;

/** The card on Budget setup; fills the height its container gives it. Figma: Budget setup card 447:2915. */
export interface BudgetSetupCardProps {
  /** "normal" (default, check icon) or "off" (info icon, slider Off). */
  zone?: "normal" | "off";
  slider: { value: number; label: string; dragging?: boolean };
  /** Text: H3; changes with the amount (content guide). */
  title: string;
  /** Text: body; changes with the amount. */
  body: string;
  /** Default true. */
  notify?: boolean;
  /** Default "Notify when something is off track". */
  notifyLabel?: string;
  onNotifyChange?: (on: boolean) => void;
}
export declare function BudgetSetupCard(props: BudgetSetupCardProps): HTMLElement;

/** The phone screen every mock is built on: 428 × 926, radius-screen. Figma: Page 523:3719. */
export interface PageProps {
  /** Page header title. */
  title: string;
  /** Page header: back button. Default true. */
  back?: boolean;
  /** Page header: "cancel" link. Default false. */
  cancel?: boolean;
  onBack?: () => void;
  onCancel?: () => void;
  /** The page's element; fills the height between the header and the bottom. */
  content?: HTMLElement;
  /** Default "none". "button": page doesn't scroll · "buttonKeyboard": typing · "floating": page scrolls · "nav": scrolling dashboard. */
  bottom?: "none" | "button" | "buttonKeyboard" | "floating" | "nav";
  /** For button, buttonKeyboard and floating. */
  button?: ButtonProps;
  /** View and edit mode on one page (7 Dec): Category page ↔ Manage your spending. Use with bottom "floating" and an EditSwap as the content's last child. */
  editable?: boolean;
  /** Start in edit mode (with editable). */
  editing?: boolean;
}
/** The returned element carries _pui: { status, header, body (the scroller), content, button, nav, dim, locked } for the motion helpers. */
export declare function Page(props: PageProps): HTMLElement;

/** The lower content of an editable Page (7 Dec): view (the transaction list) and edit (the Budget setup card) in one place. */
export interface EditSwapProps { view: HTMLElement; edit: HTMLElement; editing?: boolean; }
export declare function EditSwap(props: EditSwapProps): HTMLElement;

/** Minimum-balance field with feedback, Pocket money setup step 1. Figma: Amount input 483:3270. */
export interface AmountInputProps {
  /** "fits" (default, check icon) · "above" · "below" (info icon + Reset to normal). */
  state?: "fits" | "above" | "below";
  /** Formatted amount. Default "$25". */
  amount?: string;
  /** Default per state: "Fits your normal" · "Above your normal" · "Below your normal" (placeholders for above / below). */
  label?: string;
  /** Default "Reset to normal". */
  resetLabel?: string;
  /** Put back our recommendation. */
  onReset?: () => void;
}
export declare function AmountInput(props: AmountInputProps): HTMLElement;

/** One saving setting with a Toggle; height follows the text. Figma: Setting row 482:3238. */
export interface SettingRowProps {
  title: string;
  /** Wraps. */
  meta: string;
  /** Icon asset name. Default: the setting's own icon, by title; Groceries (placeholder) if it has none yet. */
  icon?: IconName;
  /** Default true. */
  on?: boolean;
  onChange?: (on: boolean) => void;
}
export declare function SettingRow(props: SettingRowProps): HTMLElement;
/** Setting rows, gap 16. Figma: Setting list 483:3446. */
export declare function SettingList(props: { rows: SettingRowProps[] }): HTMLElement;

/** iOS numeric keyboard, device artwork (static, aria-hidden), 428 × 290. */
export declare function Keyboard(props?: {
  /** Tapped key: "0"–"9" or "del". Without it the keyboard is a static picture (aria-hidden). */
  onKey?: (key: string) => void;
}): HTMLElement;

/** Pocket money intro screen, 428 × 926. Figma: Intro slide 483:3349. */
export interface IntroSlideProps {
  /** h1, 2 lines; final copy. */
  headline: string;
  /** body, 3 lines; final copy. */
  body: string;
  /** Element for the fixed 380 × 497 image area. Empty: placeholder outline. */
  image?: HTMLElement;
  /** Pager. Defaults 3 and 0. */
  count?: number;
  active?: number;
  /** Page header title. Default "Pocket money". */
  title?: string;
  skipLabel?: string;
  onSkip?: () => void;
  onBack?: () => void;
  onCancel?: () => void;
}
/** Returns the screen; screen._pui = {status, pager, active} for the motion helpers (8 Dec). */
export declare function IntroSlide(props: IntroSlideProps): HTMLElement;

/** Pocket money setup screen, 428 × 926; headline fixed at 163 from the top, keyboard on or off. Figma: Setup step 483:3397. */
export interface SetupStepProps {
  headline: string;
  body: string;
  /** The step's element: AmountInput (step 1), SettingList (step 2). */
  content?: HTMLElement;
  /** Keyboard under the button. Default false. */
  keyboard?: boolean;
  /** Default "Next". */
  buttonLabel?: string;
  /** Button disabled, e.g. an empty or impossible amount. Default false. */
  buttonDisabled?: boolean;
  /** Keyboard key taps ("0"–"9", "del"). The page applies them to the amount. */
  onKey?: (key: string) => void;
  /** Page header title. Default "Pocket money". */
  title?: string;
  onNext?: () => void;
  onBack?: () => void;
  onCancel?: () => void;
}
/** Returns the screen; screen._pui = {slot, button, keyboard, status} for changes in place and the motion helpers. */
export declare function SetupStep(props: SetupStepProps): HTMLElement;

export interface ToastProps {
  /** An Icon name: the category's. */
  icon?: string;
  /** One line each, never cut. */
  title: string;
  meta?: string;
}
/** A short confirmation out of the Dynamic Island (29 Dec). Show it with motion.toastThenMove or motion.showToast. */
export declare function Toast(props: ToastProps): HTMLElement;

/** Motion (7 Dec): the approved reference "Spending watch transitions" 1796553862-7a01, proposal B, ported. Every helper returns a promise that resolves when its motion ends. */
export declare const motion: {
  EO: string; EIO: string; reduced(): boolean;
  anim(el: HTMLElement, keyframes: Keyframe[], duration: number, easing?: string, delay?: number): Promise<void>;
  /** Button: Outline <-> Filled, label crossfade. instant: no motion (e.g. the label follows the slider). */
  setButton(button: HTMLElement, filled: boolean, label: string, instant?: boolean): Promise<void>;
  swapIn(swap: HTMLElement): Promise<void>; swapOut(swap: HTMLElement): Promise<void>;
  chartIn(chart: HTMLElement): Promise<void>; chartOut(chart: HTMLElement): Promise<void>;
  /** Page header + Nav hide on scroll down, return on scroll up. Call once per Page that scrolls. */
  hideOnScroll(page: HTMLElement): void;
  /** Drill-down. container: the phone box holding the pages (position relative, clips). Resolves false if a motion is running. */
  push(container: HTMLElement, from: HTMLElement, to: HTMLElement): Promise<boolean>;
  /** Back: removes top when done. */
  pop(container: HTMLElement, top: HTMLElement, prev: HTMLElement): Promise<boolean>;
  /** Slider drag (7 Dec): updates a Budget setup card in place; value 0..1 continuous, label already rounded. Crossfades the feedback when the title changes. */
  updateBudgetCard(card: HTMLElement, p: { value: number; label?: string; zone: "normal" | "off"; title?: string; body?: string; dragging?: boolean }): Promise<void>;
  /** On release: glides the knob to value `to` (0..1), 150ms ease-out. */
  settleSlider(card: HTMLElement, to: number): Promise<void>;
  /** View → edit on an editable Page. label: the button's label in edit mode. */
  enterEdit(page: HTMLElement, swap: HTMLElement, chart: HTMLElement, label: string): Promise<void>;
  /** Edit → view. filled: the button's style in view mode (not set: true; set: false). */
  exitEdit(page: HTMLElement, swap: HTMLElement, chart: HTMLElement, label: string, filled: boolean): Promise<void>;
  /** Pocket money (8 Dec): screen to screen inside a flow. container: the phone box (position relative, clips); from: the screen shown; to: the next screen, not in the DOM yet; dir 1 forward (to from the right), -1 back. Drops from's keyboard first, raises to's after. Replaces from with to. Resolves false if a motion is running. */
  slide(container: HTMLElement, from: HTMLElement, to: HTMLElement, dir: 1 | -1): Promise<boolean>;
  /** Pocket money (8 Dec): the screen follows a horizontal drag, the next or previous screen beside it; past 50px it lands there. get(dir): the screen dir away, or null at an end. commit(dir, to): to has replaced the screen; update state, don't rebuild the container's screen. The box stays busy until to's keyboard has risen; a swipe that glides back ends without commit. Either way motion.whenIdle(container) resolves at the end. */
  attachSwipe(screen: HTMLElement, opts: { container: HTMLElement; get(dir: 1 | -1): HTMLElement | null; commit?(dir: 1 | -1, to: HTMLElement): void }): void;
  /** True while a motion runs in this phone box (push, pop, slide, a swipe from drag start until it has landed or glided back, the keyboard rise included). */
  busy(container: HTMLElement): boolean;
  /** Resolves when the running motion in this phone box has ended (at once if none). For a host that must wait before replacing the screen. */
  whenIdle(container: HTMLElement): Promise<void>;
  /** Setup step keyboard: rise (with the button), drop, or set without motion. */
  keyboardIn(screen: HTMLElement, delay?: number): Promise<void>;
  keyboardOut(screen: HTMLElement): Promise<void>;
  keyboardSet(screen: HTMLElement, shown: boolean): void;
  /** Pager drawn at position x (0..count-1, fractional between pages). */
  setPager(pager: HTMLElement, x: number): void;
  /** Confirm, then move (29 Dec): button turns disabled, the toast lands, a 200ms beat, then move() changes the page under it. */
  toastThenMove(container: HTMLElement, toast: HTMLElement, move: () => Promise<unknown>, button?: HTMLButtonElement): Promise<unknown>;
  /** Shows a toast in this phone box, after a running motion. A second one replaces the first one's words. Resolves when it has landed. */
  showToast(container: HTMLElement, toast: HTMLElement): Promise<boolean>;
  hideToast(container: HTMLElement): Promise<boolean>;
};