import type { ComponentType, HTMLAttributes } from 'react';

import { Icon } from '@iconify/react/offline';

import { cn } from '@/lib/utils';

import { iconData } from './icon-data';

type IconComponentProps = HTMLAttributes<HTMLSpanElement> & {
    strokeWidth?: number | string;
};

export type IconComponent = ComponentType<IconComponentProps>;

function createIcon(icon: keyof typeof iconData, displayName: string): IconComponent {
    const IconComponent = ({ className, strokeWidth, ...props }: IconComponentProps) => (
        <span
            {...props}
            className={cn('inline-flex items-center justify-center shrink-0', className)}
            role={props['aria-label'] === undefined ? undefined : 'img'}
        >
            <Icon aria-hidden="true" className="size-full" icon={iconData[icon]} strokeWidth={strokeWidth} />
        </span>
    );
    IconComponent.displayName = displayName;
    return IconComponent;
}

export const AlertCircle = createIcon('lucide:circle-alert', 'AlertCircle');
export const AtSign = createIcon('lucide:at-sign', 'AtSign');
export const ArrowDown = createIcon('lucide:arrow-down', 'ArrowDown');
export const ArrowLeft = createIcon('lucide:arrow-left', 'ArrowLeft');
export const ArrowLeftRight = createIcon('lucide:arrow-left-right', 'ArrowLeftRight');
export const ArrowRight = createIcon('lucide:arrow-right', 'ArrowRight');
export const ArrowRightLeft = createIcon('lucide:arrow-right-left', 'ArrowRightLeft');
export const ArrowUp = createIcon('lucide:arrow-up', 'ArrowUp');
export const ArrowUpDown = createIcon('lucide:arrow-up-down', 'ArrowUpDown');
export const Banknote = createIcon('lucide:banknote', 'Banknote');
export const BarChart3 = createIcon('lucide:chart-no-axes-column', 'BarChart3');
export const Bell = createIcon('lucide:bell', 'Bell');
export const CalendarIcon = createIcon('lucide:calendar', 'CalendarIcon');
export const ChartNoAxesColumnIncreasing = createIcon(
    'lucide:chart-no-axes-column-increasing',
    'ChartNoAxesColumnIncreasing',
);
export const Check = createIcon('lucide:check', 'Check');
export const ChevronDown = createIcon('lucide:chevron-down', 'ChevronDown');
export const ChevronLeft = createIcon('lucide:chevron-left', 'ChevronLeft');
export const ChevronRight = createIcon('lucide:chevron-right', 'ChevronRight');
export const CircleDashed = createIcon('lucide:circle-dashed', 'CircleDashed');
export const CreditCard = createIcon('lucide:credit-card', 'CreditCard');
export const Eye = createIcon('lucide:eye', 'Eye');
export const EyeOff = createIcon('lucide:eye-off', 'EyeOff');
export const FileText = createIcon('lucide:file-text', 'FileText');
export const Info = createIcon('ant-design:info-circle-outlined', 'Info');
export const Landmark = createIcon('lucide:landmark', 'Landmark');
export const LayoutDashboard = createIcon('lucide:layout-dashboard', 'LayoutDashboard');
export const List = createIcon('lucide:list', 'List');
export const LoaderCircle = createIcon('lucide:loader-circle', 'LoaderCircle');
export const LogIn = createIcon('lucide:log-in', 'LogIn');
export const LogOut = createIcon('lucide:log-out', 'LogOut');
export const LockKeyhole = createIcon('lucide:lock-keyhole', 'LockKeyhole');
export const Mail = createIcon('lucide:mail', 'Mail');
export const Menu = createIcon('lucide:menu', 'Menu');
export const Moon = createIcon('lucide:moon', 'Moon');
export const Pencil = createIcon('lucide:pencil', 'Pencil');
export const PiggyBank = createIcon('lucide:piggy-bank', 'PiggyBank');
export const Plus = createIcon('lucide:plus', 'Plus');
export const RotateCcw = createIcon('lucide:rotate-ccw', 'RotateCcw');
export const Save = createIcon('lucide:save', 'Save');
export const Search = createIcon('lucide:search', 'Search');
export const ShieldCheck = createIcon('lucide:shield-check', 'ShieldCheck');
export const Star = createIcon('lucide:star', 'Star');
export const Settings = createIcon('lucide:settings', 'Settings');
export const SlidersHorizontal = createIcon('lucide:sliders-horizontal', 'SlidersHorizontal');
export const Globe = createIcon('lucide:globe', 'Globe');
export const Sun = createIcon('lucide:sun', 'Sun');
export const Tag = createIcon('lucide:tag', 'Tag');
export const TrendingDown = createIcon('lucide:trending-down', 'TrendingDown');
export const TrendingUp = createIcon('lucide:trending-up', 'TrendingUp');
export const Trash2 = createIcon('lucide:trash-2', 'Trash2');
export const UserPlus = createIcon('lucide:user-plus', 'UserPlus');
export const UserRound = createIcon('lucide:user-round', 'UserRound');
export const Users = createIcon('lucide:users', 'Users');
export const Wallet = createIcon('lucide:wallet', 'Wallet');
export const WalletCards = createIcon('lucide:wallet-cards', 'WalletCards');
export const Wrench = createIcon('lucide:wrench', 'Wrench');
export const X = createIcon('lucide:x', 'X');
export const Download = createIcon('lucide:download', 'Download');
export const Ellipsis = createIcon('lucide:ellipsis', 'Ellipsis');
export const Briefcase = createIcon('lucide:briefcase-business', 'Briefcase');
export const ShoppingCart = createIcon('lucide:shopping-cart', 'ShoppingCart');
export const House = createIcon('lucide:house', 'House');
export const Utensils = createIcon('lucide:utensils', 'Utensils');
export const Zap = createIcon('lucide:zap', 'Zap');
export const Gamepad2 = createIcon('lucide:gamepad-2', 'Gamepad2');
export const Car = createIcon('lucide:car', 'Car');
export const Heart = createIcon('lucide:heart', 'Heart');
