import * as fs from 'fs';
import * as path from 'path';

import * as vscode from 'vscode';

import { generateModule } from './generator';

export function activate(context: vscode.ExtensionContext): void {
  const disposable = vscode.commands.registerCommand('spa-module.generate', async () => {
    const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
    if (!workspaceFolder) {
      vscode.window.showErrorMessage('Откройте папку проекта в VS Code.');
      return;
    }

    const rootPath = workspaceFolder.uri.fsPath;
    const srcPath = path.join(rootPath, 'src');
    const modulesPath = path.join(srcPath, 'modules');

    if (!fs.existsSync(srcPath) || !fs.statSync(srcPath).isDirectory()) {
      vscode.window.showErrorMessage('В проекте не найдена папка src/.');
      return;
    }

    const moduleName = await vscode.window.showInputBox({
      title: 'Имя модуля',
      prompt: 'Введите имя в kebab-case или camelCase (например: catalog или my-feature)',
      placeHolder: 'my-module',
      validateInput: (value: string) => {
        const trimmed = value.trim();
        if (!trimmed) return 'Введите имя модуля';
        if (!/^[a-zA-Z][a-zA-Z0-9-_]*$/.test(trimmed)) {
          return 'Допустимы только буквы, цифры, дефис и подчёркивание';
        }
        return null;
      },
    });

    if (moduleName === undefined || !moduleName.trim()) return;

    const withStore = await vscode.window.showQuickPick(
      [
        { label: '$(database) С Redux store (reducer)', value: true },
        { label: '$(file) Без store', value: false },
      ],
      {
        title: 'Добавить Redux store?',
        placeHolder: 'Выберите вариант',
      },
    );

    if (withStore === undefined) return;

    const withPage = await vscode.window.showQuickPick(
      [
        { label: '$(file-submodule) Да, сгенерировать страницу', value: true },
        { label: '$(close) Нет', value: false },
      ],
      {
        title: 'Сгенерировать страницу под модуль?',
        placeHolder: 'Страница подключит модуль и экспортирует routes',
      },
    );

    if (withPage === undefined) return;

    let route: string | undefined;
    if (withPage.value) {
      route = await vscode.window.showInputBox({
        title: 'Роут страницы',
        prompt: 'Путь, по которому открывается страница (например: /catalog или /my-feature)',
        placeHolder: '/my-module',
        value: `/${moduleName.trim().replace(/\s+/g, '-')}`,
        validateInput: (value: string) => {
          const trimmed = value.trim();
          if (!trimmed) return 'Введите роут';
          const withSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
          if (!/^\/[a-zA-Z0-9/_*-]*$/.test(withSlash)) {
            return 'Роут должен начинаться с / и содержать только буквы, цифры, /, - и _';
          }
          return null;
        },
      });
      if (route === undefined || !route.trim()) return;
      route = route.trim().startsWith('/') ? route.trim() : `/${route.trim()}`;
    }

    try {
      const created = generateModule({
        moduleName: moduleName.trim(),
        withStore: withStore.value,
        modulesPath,
        generatePage: withPage.value,
        route: route?.trim(),
      });

      const msg = withPage.value && route
        ? `Создан модуль и страница (${route}) — ${created.length} файлов`
        : `Создан модуль: ${path.basename(path.dirname(created[0]))} (${created.length} файлов)`;
      vscode.window.showInformationMessage(msg);

      const mainTsx = created.find(
        p => p.endsWith('.tsx') && !p.includes(path.sep + 'components' + path.sep),
      );
      const fileToOpen = mainTsx || created[0];
      const doc = await vscode.workspace.openTextDocument(fileToOpen);
      await vscode.window.showTextDocument(doc);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      vscode.window.showErrorMessage(message);
    }
  });

  context.subscriptions.push(disposable);
}

export function deactivate(): void {}
