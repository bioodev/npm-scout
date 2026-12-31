import type { Icon, IconWeight } from '@phosphor-icons/react';
import {
    ArrowsClockwise, ChartBar, Flask, Gear, Globe, NotePencil, Question, Rocket, Toolbox, Translate, Wrench
} from '@phosphor-icons/react';

/** Mapa explícito nombre -> ícono (el campo `icon` de categories.json). Evita importar toda la librería. */
const ICONS: Record<string, Icon> = {
    ArrowsClockwise, ChartBar, Flask, Gear, Globe, NotePencil, Rocket, Toolbox, Translate, Wrench
};

interface CategoryIconProps {
    name: string;
    className?: string;
    weight?: IconWeight;
}

export const CategoryIcon = ({ name, className, weight = 'duotone' }: CategoryIconProps) => {
    const Cmp = ICONS[name] ?? Question;
    return <Cmp className={className} weight={weight} aria-hidden="true" />;
};
