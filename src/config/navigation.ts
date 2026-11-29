import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  CreditCard,
  CalendarDays,
  Repeat,
  Tags,
  PieChart,
  TrendingUp,
  ChartCandlestick,
  ChartArea,
  Landmark,
  Coins,
  ShoppingBag,
  FolderOpen,
  HandCoins,
  Target,
  ChartColumn,
  Settings,
  Database,
} from "lucide-react"

export const dashboardItem = {
  path: "/",
  title: "Dashboard",
  icon: LayoutDashboard,
}

export const navigationGroups = [
  {
    title: "Money management",
    items: [
      {
        path: "transactions",
        title: "Transactions",
        description: "Manage daily income and expenses.",
        icon: ArrowLeftRight,
      },
      {
        path: "accounts",
        title: "Accounts & Wallets",
        description: "Manage cash and bank balances.",
        icon: Wallet,
      },
      {
        path: "budgets",
        title: "Budgets",
        description: "Track monthly spending limits.",
        icon: PieChart,
      },
      {
        path: "categories",
        title: "Categories",
        description: "Manage financial categories.",
        icon: Tags,
      },
      {
        path: "recurring",
        title: "Recurring Payments",
        description: "Manage repeating transactions.",
        icon: Repeat,
      },
      {
        path: "calendar",
        title: "Calendar",
        description: "View daily financial activity.",
        icon: CalendarDays,
      },
    ],
  },
  {
    title: "Investments",
    items: [
      {
        path: "portfolio",
        title: "Portfolio Overview",
        description: "Track your investment wealth.",
        icon: PieChart,
      },
      {
        path: "stocks",
        title: "Stocks",
        description: "Track stocks and market prices.",
        icon: TrendingUp,
      },
      {
        path: "etfs",
        title: "ETFs",
        description: "Track exchange-traded funds.",
        icon: ChartCandlestick,
      },
      {
        path: "mutual-funds",
        title: "Mutual Funds",
        description: "Track NAV, units and SIPs.",
        icon: ChartArea,
      },
      {
        path: "deposits",
        title: "FD & RD",
        description: "Track deposits and maturities.",
        icon: Landmark,
      },
      {
        path: "metals",
        title: "Gold & Silver",
        description: "Track precious metal holdings.",
        icon: Coins,
      },
    ],
  },
  {
    title: "Assets & liabilities",
    items: [
      {
        path: "purchases",
        title: "Purchases & Warranties",
        description: "Manage products and purchase bills.",
        icon: ShoppingBag,
      },
      {
        path: "credit-cards",
        title: "Credit Cards",
        description: "Track limits, balances and dues.",
        icon: CreditCard,
      },
      {
        path: "loans",
        title: "Loans & EMI",
        description: "Manage loans and repayments.",
        icon: HandCoins,
      },
      {
        path: "goals",
        title: "Financial Goals",
        description: "Track your savings goals.",
        icon: Target,
      },
    ],
  },
  {
    title: "Reports & documents",
    items: [
      {
        path: "reports",
        title: "Financial Reports",
        description: "Analyse spending and net worth.",
        icon: ChartColumn,
      },
      {
        path: "documents",
        title: "Documents",
        description: "Manage private financial files.",
        icon: FolderOpen,
      },
    ],
  },
  {
    title: "Preferences",
    items: [
      {
        path: "settings",
        title: "Settings",
        description: "Manage application preferences.",
        icon: Settings,
      },
      {
        path: "backup",
        title: "Import, Export & Backup",
        description: "Migrate and back up financial data.",
        icon: Database,
      },
    ],
  },
]

export const modules =
  navigationGroups.flatMap(group => group.items)
