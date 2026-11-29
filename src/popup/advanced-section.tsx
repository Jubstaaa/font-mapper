import { ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'

import type { FontMapping } from '@/lib/chrome-storage.types'

import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { cn } from '@/lib/utils'

import { AdvancedColor } from './advanced-color'
import { LabeledSlider } from './labeled-slider'

const LINE_HEIGHT_MIN = 0.8
const LINE_HEIGHT_MAX = 3
const LINE_HEIGHT_STEP = 0.05
const LINE_HEIGHT_DEFAULT = 1.5

const LETTER_SP_MIN = -0.1
const LETTER_SP_MAX = 0.5
const LETTER_SP_STEP = 0.01
const LETTER_SP_DEFAULT = 0

const WORD_SP_MIN = -0.2
const WORD_SP_MAX = 1
const WORD_SP_STEP = 0.05
const WORD_SP_DEFAULT = 0

interface AdvancedSectionProps {
    inert: boolean
    mapping: FontMapping
    onColorChange: (value: string | undefined) => void
    onLetterSpacingChange: (value: number | undefined) => void
    onLineHeightChange: (value: number | undefined) => void
    onWordSpacingChange: (value: number | undefined) => void
}

export function AdvancedSection({
    inert,
    mapping,
    onColorChange,
    onLetterSpacingChange,
    onLineHeightChange,
    onWordSpacingChange,
}: AdvancedSectionProps) {
    const [advancedOpen, setAdvancedOpen] = useState(false)
    const advancedActive =
        mapping.lineHeight !== undefined ||
        mapping.letterSpacing !== undefined ||
        mapping.wordSpacing !== undefined ||
        mapping.color !== undefined
    const inertClass = inert ? 'opacity-70' : ''

    return (
        <Collapsible
            className="flex flex-col"
            onOpenChange={setAdvancedOpen}
            open={advancedOpen}>
            <CollapsibleTrigger
                className={cn(
                    'flex items-center justify-between gap-2 border-t border-primary/15 px-2.5 py-1.5 text-left text-[10px] font-medium uppercase tracking-wide text-muted-foreground transition-colors hover:bg-accent/40 hover:text-foreground',
                    inertClass
                )}
                inert={inert}>
                <span className="flex items-center gap-1.5">
                    Advanced
                    {advancedActive && !advancedOpen && (
                        <>
                            <span className="sr-only"> (overrides set)</span>
                            <span
                                aria-hidden
                                className="size-1.5 rounded-full bg-primary"
                            />
                        </>
                    )}
                </span>
                {advancedOpen ? (
                    <ChevronUp className="size-3" />
                ) : (
                    <ChevronDown className="size-3" />
                )}
            </CollapsibleTrigger>
            <CollapsibleContent className="flex flex-col">
                <LabeledSlider
                    defaultValue={LINE_HEIGHT_DEFAULT}
                    formatValue={v => v.toFixed(2)}
                    inert={inert}
                    label="Line"
                    max={LINE_HEIGHT_MAX}
                    min={LINE_HEIGHT_MIN}
                    onCommit={onLineHeightChange}
                    onReset={() => {
                        onLineHeightChange(undefined)
                    }}
                    persistedValue={mapping.lineHeight ?? LINE_HEIGHT_DEFAULT}
                    step={LINE_HEIGHT_STEP}
                />
                <LabeledSlider
                    defaultValue={LETTER_SP_DEFAULT}
                    formatValue={v => `${v.toFixed(2)}em`}
                    inert={inert}
                    label="Letter"
                    max={LETTER_SP_MAX}
                    min={LETTER_SP_MIN}
                    onCommit={onLetterSpacingChange}
                    onReset={() => {
                        onLetterSpacingChange(undefined)
                    }}
                    persistedValue={mapping.letterSpacing ?? LETTER_SP_DEFAULT}
                    step={LETTER_SP_STEP}
                />
                <LabeledSlider
                    defaultValue={WORD_SP_DEFAULT}
                    formatValue={v => `${v.toFixed(2)}em`}
                    inert={inert}
                    label="Word"
                    max={WORD_SP_MAX}
                    min={WORD_SP_MIN}
                    onCommit={onWordSpacingChange}
                    onReset={() => {
                        onWordSpacingChange(undefined)
                    }}
                    persistedValue={mapping.wordSpacing ?? WORD_SP_DEFAULT}
                    step={WORD_SP_STEP}
                />
                <AdvancedColor
                    inert={inert}
                    onCommit={onColorChange}
                    onReset={() => {
                        onColorChange(undefined)
                    }}
                    persistedValue={mapping.color}
                />
            </CollapsibleContent>
        </Collapsible>
    )
}
