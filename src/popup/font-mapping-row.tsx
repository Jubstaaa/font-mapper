import { ArrowRight } from 'lucide-react'

import type { LocalFontFamilyVariants } from '@/lib/chrome-fonts'
import type { FontMapping } from '@/lib/chrome-storage.types'

import { quoteFamily } from '@/lib/font-family'
import { cn } from '@/lib/utils'

import { AdvancedSection } from './advanced-section'
import { FontCombobox } from './font-combobox'
import { LabeledSlider } from './labeled-slider'
import { MappingWarning } from './mapping-warning'
import { deriveMappingWarning } from './mapping-warning-state'
import { StyleToggles } from './style-toggles'

interface FontMappingRowProps {
    mapping: FontMapping | null
    onChange: (value: null | string) => void
    onColorChange: (value: string | undefined) => void
    onHover: (hovering: boolean) => void
    onLetterSpacingChange: (value: number | undefined) => void
    onLineHeightChange: (value: number | undefined) => void
    onScaleChange: (scale: number) => void
    onStyleChange: (style: { bold?: boolean; italic?: boolean }) => void
    onWordSpacingChange: (value: number | undefined) => void
    options: string[]
    source: string
    sourceOnPage: boolean
    targetAvailable: boolean
    variants: LocalFontFamilyVariants | null
}

const SCALE_MIN = 0.5
const SCALE_MAX = 2
const SCALE_STEP = 0.05
const SCALE_DEFAULT = 1

type MappingControlsProps = Pick<
    FontMappingRowProps,
    | 'onColorChange'
    | 'onLetterSpacingChange'
    | 'onLineHeightChange'
    | 'onScaleChange'
    | 'onStyleChange'
    | 'onWordSpacingChange'
    | 'variants'
> & {
    inert: boolean
    mapped: string
    mapping: FontMapping
}

export function FontMappingRow({
    mapping,
    onChange,
    onColorChange,
    onHover,
    onLetterSpacingChange,
    onLineHeightChange,
    onScaleChange,
    onStyleChange,
    onWordSpacingChange,
    options,
    source,
    sourceOnPage,
    targetAvailable,
    variants,
}: FontMappingRowProps) {
    const mapped = mapping?.name ?? null

    const warning = deriveMappingWarning({
        mappedName: mapped,
        sourceOnPage,
        targetAvailable,
    })
    const inert = warning?.kind === 'orphan'
    const inertClass = inert ? 'opacity-70' : ''

    return (
        <li
            className={cn(
                'flex flex-col rounded-lg border bg-card transition-colors',
                rowClassName(warning?.kind ?? null, Boolean(mapped))
            )}
            onMouseEnter={() => {
                onHover(true)
            }}
            onMouseLeave={() => {
                onHover(false)
            }}>
            <div
                className={cn(
                    'flex items-center gap-2 px-2.5 py-2',
                    inertClass
                )}
                inert={inert}>
                <div className="min-w-0 flex-1">
                    <div
                        className="truncate text-left text-[13px] text-foreground"
                        style={{
                            fontFamily: `${quoteFamily(source)}, sans-serif`,
                        }}
                        title={source}>
                        {source}
                    </div>
                </div>
                <ArrowRight className="size-3 shrink-0 text-muted-foreground/50" />
                <div className="min-w-0 flex-1">
                    <FontCombobox
                        label={`Replacement font for ${source}`}
                        options={options}
                        value={mapped}
                        onSelect={onChange}
                    />
                </div>
            </div>

            {warning && (
                <MappingWarning
                    kind={warning.kind}
                    label={warning.label}
                    tooltip={warning.tooltip}
                />
            )}

            {mapped && mapping && (
                <MappingControls
                    inert={inert}
                    mapped={mapped}
                    mapping={mapping}
                    variants={variants}
                    onColorChange={onColorChange}
                    onLetterSpacingChange={onLetterSpacingChange}
                    onLineHeightChange={onLineHeightChange}
                    onScaleChange={onScaleChange}
                    onStyleChange={onStyleChange}
                    onWordSpacingChange={onWordSpacingChange}
                />
            )}
        </li>
    )
}

function MappingControls({
    inert,
    mapped,
    mapping,
    onColorChange,
    onLetterSpacingChange,
    onLineHeightChange,
    onScaleChange,
    onStyleChange,
    onWordSpacingChange,
    variants,
}: MappingControlsProps) {
    const boldAvailable =
        Boolean(variants?.bold) || Boolean(variants?.boldItalic)
    const italicAvailable =
        Boolean(variants?.italic) || Boolean(variants?.boldItalic)

    return (
        <>
            <LabeledSlider
                defaultValue={SCALE_DEFAULT}
                formatValue={v => `${Math.round(v * 100)}%`}
                inert={inert}
                label="Scale"
                max={SCALE_MAX}
                min={SCALE_MIN}
                persistedValue={mapping.scale ?? SCALE_DEFAULT}
                step={SCALE_STEP}
                onCommit={onScaleChange}
                onReset={() => {
                    onScaleChange(SCALE_DEFAULT)
                }}
            />
            <StyleToggles
                boldActive={mapping.bold === true}
                boldAvailable={boldAvailable}
                inert={inert}
                italicActive={mapping.italic === true}
                italicAvailable={italicAvailable}
                mappedName={mapped}
                onChange={onStyleChange}
            />
            <AdvancedSection
                inert={inert}
                mapping={mapping}
                onColorChange={onColorChange}
                onLetterSpacingChange={onLetterSpacingChange}
                onLineHeightChange={onLineHeightChange}
                onWordSpacingChange={onWordSpacingChange}
            />
        </>
    )
}

function rowClassName(
    warningKind: 'missing' | 'orphan' | null,
    mapped: boolean
): string {
    if (warningKind === 'orphan') {
        return 'border-border/40 bg-muted/30'
    }

    if (warningKind === 'missing') {
        return 'border-amber-500/40 bg-amber-500/[0.04]'
    }

    if (mapped) {
        return 'border-primary/30 bg-primary/[0.03]'
    }

    return 'border-border/70 hover:border-border'
}
