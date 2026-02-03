# SPA Module Generator

Расширение VS Code для шаблона **Project Template Frontend SPA React**. Генерирует полную структуру модуля в `src/modules/<имя-модуля>/` по соглашениям проекта.

## Как использовать

1. Откройте корень проекта (где есть папка `src/modules/`) в VS Code.
2. Вызовите команду **SPA Module: сгенерировать структуру модуля** (Command Palette: `Ctrl+Shift+P` / `Cmd+Shift+P`).
3. Введите имя модуля в kebab-case или camelCase (например: `catalog`, `my-feature`).
4. Выберите, нужен ли Redux store (reducer) в модуле.
5. Расширение создаст папку модуля и все файлы; откроется основной компонент модуля.

## Что создаётся

- `index.ts` — точка входа (lazy-компонент и при необходимости `reducer`)
- `<имя>.tsx` — основной компонент
- `api/`, `components/`, `constants/`, `containers/`, `selectors/`, `store/`, `types/` — по шаблону проекта

## Разработка расширения

```bash
cd vscode-extension
npm install
npm run compile
```

Запуск в режиме отладки: в VS Code откройте папку `vscode-extension`, нажмите F5 (Run and Debug). Откроется новое окно с расширением; в нём откройте корень основного проекта и выполните команду.

## Сборка и установка расширения

### Собрать .vsix (файл для установки)

```bash
cd vscode-extension
npm install
npm run package
```

В папке `vscode-extension` появится файл **`spa-module-generator-0.1.0.vsix`**.

### Установить в свой VS Code

1. Откройте VS Code.
2. Откройте панель расширений: `Ctrl+Shift+X` (или View → Extensions).
3. В правом верхнем углу панели нажмите **"..."** (три точки).
4. Выберите **Install from VSIX...**.
5. Укажите путь к файлу `spa-module-generator-0.1.0.vsix`.
6. После установки перезагрузите окно при необходимости (или нажмите «Reload» в карточке расширения).

Команда **SPA Module: сгенерировать структуру модуля** появится в Command Palette (`Ctrl+Shift+P`).

### Поделиться с другими

- **Через файл .vsix** — отправьте коллегам файл `spa-module-generator-0.1.0.vsix`. Они устанавливают его так же: Extensions → "..." → Install from VSIX.
- **Через Marketplace** — зарегистрируйтесь на [marketplace.visualstudio.com](https://marketplace.visualstudio.com/) (аккаунт Microsoft), установите [vsce](https://github.com/microsoft/vscode-vsce) и выполните `vsce publish` (потребуется токен). Тогда расширение можно будет ставить по имени из Marketplace.
