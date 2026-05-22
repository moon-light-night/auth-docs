import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  docsSidebar: [
    'index',
    {
      type: 'category',
      label: '1. Обзор проекта',
      items: [
        '01-project-overview/system-description',
        '01-project-overview/roles',
        '01-project-overview/assumptions-constraints',
      ],
    },
    {
      type: 'category',
      label: '2. Контекст системы',
      items: [
        '02-system-context/context-diagram',
        '02-system-context/components',
      ],
    },
    '03-glossary',
    {
      type: 'category',
      label: '4. Требования',
      items: [
        '04-requirements/business-requirements',
        '04-requirements/functional',
        '04-requirements/non-functional',
        '04-requirements/business-rules',
      ],
    },
    {
      type: 'category',
      label: '5. User Stories',
      items: [
        '05-user-stories/us-001-registration',
        '05-user-stories/us-002-login',
        '05-user-stories/us-003-password-reset',
        '05-user-stories/us-004-email-confirm',
        '05-user-stories/us-005-session',
        '05-user-stories/us-006-profile',
        '05-user-stories/us-007-access-audit',
      ],
    },
    {
      type: 'category',
      label: '6. Диаграммы',
      items: [
        '06-diagrams/use-case',
        {
          type: 'category',
          label: 'BPMN',
          items: [
            '06-diagrams/bpmn/registration',
            '06-diagrams/bpmn/login',
            '06-diagrams/bpmn/password-reset',
          ],
        },
        {
          type: 'category',
          label: 'Sequence',
          items: [
            '06-diagrams/sequence/registration',
            '06-diagrams/sequence/login',
            '06-diagrams/sequence/email-confirm',
            '06-diagrams/sequence/refresh',
            '06-diagrams/sequence/logout',
            '06-diagrams/sequence/password-reset',
            '06-diagrams/sequence/profile',
          ],
        },
        {
          type: 'category',
          label: 'State Machine',
          items: ['06-diagrams/state-machine/user-status'],
        },
        {
          type: 'category',
          label: 'ERD',
          items: ['06-diagrams/erd/data-model'],
        },
      ],
    },
    {
      type: 'category',
      label: '7. API',
      items: [
        '07-api/api-reference',
        '07-api/openapi/index',
      ],
    },
    {
      type: 'category',
      label: '8. База данных',
      items: ['08-database/ddl/index'],
    },
    {
      type: 'category',
      label: '9. Тестирование',
      items: [
        '09-testing/test-cases',
        '09-testing/checklists/index',
      ],
    },
    {
      type: 'category',
      label: '10. Трассировка',
      items: ['10-traceability/requirements-matrix'],
    },
  ],
};

export default sidebars;
