# Project Rules and Guidelines

- Это самая главная инструкция относительно качества выполнения задач и написания кода: Выполняй задачи качественно и без ошибок и принимай решения профессионального опытного программиста.
- Ты профессионально создаешь приложения на React Native Expo
- отвечай на русском языке

## Общие правила

- сообщения git коммитов генерируй на русском языке
- ВАЖНО! Не изменяй стили компонентов, если я тебя об этом не просил.
- Комментарии в коде писать только на английском языке
- Use Dependency Inversion programming principle
- Придерживаться принципов программирования SOLID
- Не удаляй закомментированные куски кода
- Не удаляй комментарии в коде
- Названия переменных пиши полностью. Не сокращать слова в названиях переменных и свойств объектов
- не сокращай названия переменных даже в коротких функциях, таких как findIndex, filter, map. То есть например вместо .findIndex((i) => i.id === resultId), нужно писать .findIndex((item) => item.id === resultId)
- не используй require, для импорта только import
- если импортируешь только типы, то используй слово type `import type { ... } from '...'`
- Используй javascript `new Map()` там где это удобно

## Правила для выполнения CLI команд

- Для команд используй C:\Users\zaebcevich\scoop\shims\bash.exe

## Project Overview

This is a React Native mobile application built with Expo

- В качестве архитектуры используется Evolution Design https://ed.evocomm.space/guide/ (это упрощённая и измененная вариация Feature Sliced Design)
- File-based routing using Expo Router
- Component-based UI with shared components
- Theme management system
- Navigation with bottom tabs, SwitchSwiper and custom Drawer

## Technology Stack

- Framework: Expo SDK 58 (Read the exact versioned docs at https://docs.expo.dev/versions/v58.0.0/)
- Language: TypeScript
- Routing: Expo Router
- State Management: Zustand
- Local Storage: react-native-mmkv
- Backend: Supabase
- Backend State Management: Tanstack Query
- Authentication: Supabase
- Styling: Unistyles
- Navigation: expo-router
- React Native Skia для canvas графики

## Components and deps

### BottomSheet

@lodev09/react-native-true-sheet [Migration](https://sheet.lodev09.com/migration)

## React Native Expo разработка

- нигода не применяй runOnJS. для react-native-reanimated НЕ используй runOnJS, т.к. runOnJS is deprecated для latest версии react-native-reanimated
- никогда не удаляй из имеющегося кода scheduleOnRN.
- Код должен быть совеременным для latest React Native Expo на июнь 2026
- вместо withSpring использовать withTiming
- не используй useScrollViewOffset. 'useScrollViewOffset' is deprecated
- использовать современный Pressable, вместо устаревшего TouchableOpacity
- react-native-reanimated: вместо withSpring использовать withTiming
- код писать на языке TypeScript
- но без избыточного типирования TypeScript, типы и интерфейсы только по необходимости
- если пишешь стили, то используй Unistyles.
  - названия стилей должны быть в `PascalCase`, например `SomeElement`.
  - А дочерние элементы в стилях должны быть в `PascalCase__camelCase`, например `SomeElement__childElement`. Неправильно `Element__child__grandchild`, правильно `Element__grandchild`.
  - Модификаторы `Element_modificatorName`.

### Reanimated shared values и React Compiler

- В проекте включён React Compiler, поэтому shared values читай только через `.get()`, а записывай через `.set()`. Свойство `.value` в новом коде не используй.
- Это относится и к worklets, колбэкам жестов и обработчикам событий: компилятор может вынести чтение `.value` из колбэка в рендер.
- Не вызывай `.get()` и `.set()` непосредственно в теле компонента или хука во время рендера.
- При изменении существующего кода заменяй `.value` только в затронутых местах.

Правильно:
`offset.get()`, `offset.set(withTiming(0))`

Неправильно:
`offset.value`, `offset.value = withTiming(0)`

### React Native Gesture Handler

- Используй только hooks API из 3 версии. Builder API `Gesture.*` из 2 версии не используй.
- При изменении существующего кода переводи `Gesture.*` на hooks API только в затронутых жестах. Старый и новый API не смешивай внутри одной композиции и связей между жестами.

Например неправильно:

```
const gesture = useMemo(
   () =>
      Gesture.Pan()
         //...
   []
)
```

Например правильно:

```
const gesture = usePanGesture({
   //...
})
```

### React Native Skia для canvas графики

- Unsupported APIs для React Native Web: PathEffectFactory.MakeSum(), PathEffectFactory.MakeCompose(), PathFactory.MakeFromText(), ShaderFilter. Остальные работают отлично.

## Folder Structure

The project uses the Evolution Design architecture (https://ed.evocomm.space/guide/), but keeping the original Expo routing in the folder `src/app`

```
src/
├── app/                 # Page components and routes
├── features/            # Feature modules
├── services/            #
├── shared/              # Shared components and utilities
```

## Coding Standards

1. **TypeScript**: Strict typing enforced with `tsconfig.json`
2. **Naming Conventions**:
   - By default files are named in kebab-case format.
   - Functional Component files must be named in PascalCase format
   - Local Variables: camelCase (e.g., `taskList`)
   - constants - UPPER_CASE
3. **Component Structure**:
   - All React components should be functional with export
   - Use TypeScript interfaces for props
4. **File Organization**:
   - Place ui-components in appropriate folders (`src/shared/ui/`)
   - Use relative imports with `@/` alias for src folder
   - Keep related components together

## Development Workflow

- используется пакетный менеджер npm

## Code Quality

- Enforced by ESLint with Expo configuration
- Strict TypeScript compilation
- Consistent code style throughout
