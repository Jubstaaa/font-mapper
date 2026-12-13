import { ScrollArea } from '@/components/ui/scroll-area'
import { getFamilyVariants } from '@/lib/chrome-fonts'

import type { usePopupController } from './popup.hooks'

import { FontMappingRow } from './font-mapping-row'

type Controller = ReturnType<typeof usePopupController>

type MappingListProps = Pick<
    Controller,
    | 'allSources'
    | 'familyOptions'
    | 'handleChange'
    | 'handleColorChange'
    | 'handleHover'
    | 'handleLetterSpacingChange'
    | 'handleLineHeightChange'
    | 'handleScaleChange'
    | 'handleStyleChange'
    | 'handleWordSpacingChange'
    | 'localFontIndex'
    | 'localFonts'
    | 'mappings'
    | 'usedFontsSet'
>

export function MappingList({
    allSources,
    familyOptions,
    handleChange,
    handleColorChange,
    handleHover,
    handleLetterSpacingChange,
    handleLineHeightChange,
    handleScaleChange,
    handleStyleChange,
    handleWordSpacingChange,
    localFontIndex,
    localFonts,
    mappings,
    usedFontsSet,
}: MappingListProps) {
    return (
        <ScrollArea className="h-[420px]">
            <ul className="flex flex-col gap-1.5 p-3">
                {allSources.map(font => {
                    const mapping = mappings[font] ?? null
                    const sourceOnPage = usedFontsSet.has(font)
                    const targetAvailable =
                        !mapping?.name || localFontIndex.has(mapping.name)

                    return (
                        <FontMappingRow
                            key={font}
                            mapping={mapping}
                            options={familyOptions}
                            source={font}
                            sourceOnPage={sourceOnPage}
                            targetAvailable={targetAvailable}
                            variants={
                                mapping
                                    ? getFamilyVariants(
                                          mapping.name,
                                          localFonts
                                      )
                                    : null
                            }
                            onChange={value => {
                                void handleChange(font, value)
                            }}
                            onColorChange={value => {
                                handleColorChange(font, value)
                            }}
                            onHover={hovering => {
                                handleHover(font, hovering)
                            }}
                            onLetterSpacingChange={value => {
                                handleLetterSpacingChange(font, value)
                            }}
                            onLineHeightChange={value => {
                                handleLineHeightChange(font, value)
                            }}
                            onScaleChange={scale => {
                                handleScaleChange(font, scale)
                            }}
                            onStyleChange={style => {
                                handleStyleChange(font, style)
                            }}
                            onWordSpacingChange={value => {
                                handleWordSpacingChange(font, value)
                            }}
                        />
                    )
                })}
            </ul>
        </ScrollArea>
    )
}
