import { defineTranslations } from '@getpaseo/plugin/client'
import { de, en, es, fr, ja, ko, ptBR, zhCN, zhTW } from './locales'

// What the plugin says on screen, in the languages the mod speaks.
export const messages = defineTranslations({ resources: { en, ko, ja, 'zh-CN': zhCN, 'zh-TW': zhTW, es, 'pt-BR': ptBR, de, fr } })
