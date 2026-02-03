import * as fs from 'fs';
import * as path from 'path';
import { toKebabCase, toPascalCase } from './utils';

export interface GenerateOptions {
  moduleName: string;
  withStore: boolean;
  modulesPath: string;
  generatePage?: boolean;
  route?: string;
}

function getTemplates(opt: GenerateOptions): Array<{ relativePath: string; content: string }> {
  const kebab = toKebabCase(opt.moduleName);
  const pascal = toPascalCase(opt.moduleName);
  const storeName = `${pascal}Store`;

  const files: Array<{ relativePath: string; content: string }> = [];

  // index.ts
  if (opt.withStore) {
    files.push({
      relativePath: 'index.ts',
      content: `import { lazy } from 'react';

import { ${storeName}Slice } from './store';

export const ${pascal} = lazy(() =>
  import('./${kebab}').then(module => ({
    default: module.${pascal},
  })),
);

export const reducer = {
  name: '${pascal}',
  value: ${storeName}Slice.reducer,
};
`,
    });
  } else {
    files.push({
      relativePath: 'index.ts',
      content: `import { lazy } from 'react';

export const ${pascal} = lazy(() =>
  import('./${kebab}').then(module => ({
    default: module.${pascal},
  })),
);
`,
    });
  }

  // <module>.tsx
  files.push({
    relativePath: `${kebab}.tsx`,
    content: `import React from 'react';

export const ${pascal}: React.FC = () => {
  return <div>${pascal}</div>;
};
`,
  });

  // api/
  files.push({
    relativePath: 'api/index.ts',
    content: `export * from './${kebab}-api';
`,
  });
  files.push({
    relativePath: `api/${kebab}-api.ts`,
    content: `// API-функции модуля ${pascal}
export {};
`,
  });

  // components/
  files.push({
    relativePath: 'components/index.ts',
    content: ``,
  });

  // constants/
  files.push({
    relativePath: 'constants/index.ts',
    content: `export * from './${kebab}-constants';
`,
  });
  files.push({
    relativePath: `constants/${kebab}-constants.ts`,
    content: `// Константы модуля ${pascal}
export {};
`,
  });

  // containers/
  files.push({
    relativePath: 'containers/index.ts',
    content: ``,
  });

  // selectors/
  if (opt.withStore) {
    files.push({
      relativePath: 'selectors/index.ts',
      content: `export { get${pascal}State } from './${kebab}-selectors';
`,
    });
    files.push({
      relativePath: `selectors/${kebab}-selectors.ts`,
      content: `import { createSelector } from '@reduxjs/toolkit';

import { getAppStore } from '@selectors';

import { ${pascal}StoreType } from '../types';

export const get${pascal}State = createSelector(
  [getAppStore],
  state => state.${pascal} as ${pascal}StoreType,
);
`,
    });
  } else {
    files.push({
      relativePath: 'selectors/index.ts',
      content: ``,
    });
    files.push({
      relativePath: `selectors/${kebab}-selectors.ts`,
      content: `// Селекторы модуля ${pascal} (при подключении store добавьте экспорт в index.ts)
`,
    });
  }

  // store/
  if (opt.withStore) {
    files.push({
      relativePath: 'store/index.ts',
      content: `export { ${storeName}Slice } from './${kebab}-store';
`,
    });
    files.push({
      relativePath: `store/${kebab}-store.ts`,
      content: `import { createSlice } from '@reduxjs/toolkit';

import { LoadingState } from '@constants';

import { ${pascal}StoreType } from '../types';

export const InitialStore: ${pascal}StoreType = {
  loading: LoadingState.Idle,
  items: [],
};

export const ${storeName}Slice = createSlice({
  name: '${storeName}',
  initialState: InitialStore,
  reducers: {},
});
`,
    });
  } else {
    files.push({
      relativePath: 'store/index.ts',
      content: `// Модуль без reducer — при необходимости добавьте slice и экспорт
`,
    });
    files.push({
      relativePath: `store/${kebab}-store.ts`,
      content: `// Store не экспортируется в index.ts — модуль без reducer
`,
    });
  }

  // types/
  files.push({
    relativePath: 'types/index.ts',
    content: `export type { ${pascal}StoreType } from './${kebab}-types';
`,
  });
  files.push({
    relativePath: `types/${kebab}-types.ts`,
    content: `import { LoadingState } from '@constants';

export type ${pascal}StoreType = {
  loading: LoadingState;
  items: unknown[];
};
`,
  });

  // selectors without store: simpler
  if (!opt.withStore) {
    const selIdx = files.findIndex(f => f.relativePath === `selectors/${kebab}-selectors.ts`);
    if (selIdx >= 0) {
      files[selIdx] = {
        relativePath: `selectors/${kebab}-selectors.ts`,
        content: `// Селекторы модуля ${pascal} (при необходимости подключите store в index.ts)
`,
      };
    }
    const selIndexIdx = files.findIndex(f => f.relativePath === 'selectors/index.ts');
    if (selIndexIdx >= 0) {
      files[selIndexIdx] = {
        relativePath: 'selectors/index.ts',
        content: ``,
      };
    }
  }

  return files;
}

function getPageFolderName(route: string): string {
  const trimmed = route.trim().replace(/^\/+/, '').replace(/\/+$/, '') || 'page';
  return `${trimmed.replace(/\//g, '-')}-page`;
}

function getPageTemplates(opt: GenerateOptions): Array<{ relativePath: string; content: string }> {
  const moduleKebab = toKebabCase(opt.moduleName);
  const modulePascal = toPascalCase(opt.moduleName);
  const route = opt.route!.trim().startsWith('/') ? opt.route!.trim() : `/${opt.route!.trim()}`;
  const pageFolder = getPageFolderName(route);
  const pageFileBase = pageFolder; // e.g. catalog-page
  const pageComponentName = toPascalCase(pageFolder.replace(/-/g, ' ')); // CatalogPage

  return [
    {
      relativePath: 'index.tsx',
      content: `import { ${pageComponentName} } from './${pageFileBase}';

export const routes = [
  {
    path: '${route}',
    element: <${pageComponentName} />,
  },
];
`,
    },
    {
      relativePath: `${pageFileBase}.tsx`,
      content: `import { Suspense } from 'react';

import { ${modulePascal} } from '@modules/${moduleKebab}';

export const ${pageComponentName}: React.FC = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <${modulePascal} />
    </Suspense>
  );
};
`,
    },
  ];
}

export function generatePage(options: GenerateOptions): string[] {
  if (!options.generatePage || !options.route?.trim()) return [];
  const pagesPath = path.join(path.dirname(options.modulesPath), 'pages');
  fs.mkdirSync(pagesPath, { recursive: true });

  const pageFolder = getPageFolderName(options.route);
  const basePath = path.join(pagesPath, pageFolder);
  const created: string[] = [];

  if (fs.existsSync(basePath)) {
    throw new Error(`Страница уже существует: ${basePath}`);
  }

  const templates = getPageTemplates(options);
  for (const { relativePath, content } of templates) {
    const fullPath = path.join(basePath, relativePath);
    const dir = path.dirname(fullPath);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(fullPath, content, 'utf8');
    created.push(fullPath);
  }
  return created;
}

export function generateModule(options: GenerateOptions): string[] {
  const modulesPath = options.modulesPath;
  fs.mkdirSync(modulesPath, { recursive: true });

  const basePath = path.join(modulesPath, toKebabCase(options.moduleName));
  const created: string[] = [];

  if (fs.existsSync(basePath)) {
    throw new Error(`Модуль уже существует: ${basePath}`);
  }

  const templates = getTemplates(options);

  for (const { relativePath, content } of templates) {
    const fullPath = path.join(basePath, relativePath);
    const dir = path.dirname(fullPath);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(fullPath, content, 'utf8');
    created.push(fullPath);
  }

  if (options.generatePage && options.route?.trim()) {
    const pageFiles = generatePage(options);
    created.push(...pageFiles);
  }

  return created;
}
