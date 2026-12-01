// Kick Drops Miner Web Client - Pure REST polling (no Socket.IO)
// Modeled after Twitch Drops Miner UI

// ==================== i18n ====================
const i18n = {
    en: {
        'header.initializing': 'Initializing...',
        'header.running': '● Running',
        'header.waiting': '⏳ Waiting',
        'header.stopped': '● Stopped',
        'header.auto': 'AUTO',
        'header.manual': 'Manual',
        'header.language': 'Language:',
        'header.connected': '● Connected',
        'tabs.main': 'Main', 'tabs.inventory': 'Inventory', 'tabs.settings': 'Settings', 'tabs.help': 'Help',
        'main.cookies.title': 'Cookie Status',
        'main.cookies.valid': '✓ Cookies Valid',
        'main.cookies.invalid': '✗ No Cookies',
        'main.cookies.refresh': 'Refresh Campaigns',
        'main.profile.level': 'Level {level}',
        'main.profile.xp': '{current} / {total} XP ({pct}% to next level)',
        'main.profile.total_xp': '{total} total XP',
        'main.profile.streak': 'Streak: {days}d',
        'main.profile.filter': '🎯 Target filter: {games}',
        'main.progress.title': 'Campaign Progress',
        'main.progress.active_campaigns': 'Active Campaigns',
        'main.progress.next_reward': 'Next reward: {name}',
        'main.progress.no_drop': 'No active drop',
        'main.progress.manual_mode': 'Manual mode: Mining',
        'main.progress.return_auto': 'Return to Auto Mode',
        'main.progress.minutes': '{current} / {required} minutes',
        'main.progress.remaining': 'Time remaining: {time}',
        'main.console.title': 'Logs',
        'main.channels.title': 'Channels',
        'main.channels.no_channels': 'No channels tracked yet...',
        'main.channels.watching': 'WATCHING',
        'main.channels.viewers': 'viewers',
        'main.wanted.title': 'Wanted Drop Queue',
        'main.wanted.empty': 'No wanted drops queued...',
        'inv.filters.active': 'Active', 'inv.filters.upcoming': 'Upcoming', 'inv.filters.expired': 'Expired',
        'inv.filters.finished': 'Finished',
        'inv.filters.search': 'Type to search categories...', 'inv.filters.clear': 'Clear Filters',
        'inv.empty': 'No campaigns loaded yet...',
        'inv.no_match': 'No campaigns match filters.',
        'inv.status.active': 'Active', 'inv.status.upcoming': 'Upcoming', 'inv.status.expired': 'Expired',
        'inv.ends': 'Ends: {time}',
        'inv.starts': 'Starts: {time}',
        'inv.progress_unit': '{current} / {required} min ({pct}%)',
        'inv.claimed': 'Claimed', 'inv.claim': 'Claim',
        'inv.claimed_of': '{claimed} / {total} claimed',
        'inv.upcoming_info': 'Upcoming · {count} rewards',
        'inv.expired_info': 'Expired · {unclaimed} / {total} unclaimed',
        'inv.expired_all_claimed': 'Expired · {total} / {total} all claimed',
        'inv.not_completed': 'Not Completed',
        'inv.claimed_not_completed': '{claimed} / {total} claimed · Not Completed',
        'inv.unclaimed_not_completed': '{claimed} / {total} unclaimed · Not Completed',
        'set.general.title': 'General', 'set.general.dark_mode': 'Dark Mode', 'set.general.auto_claim': 'Auto-claim rewards',
        'set.general.target_games': 'Target Games Filter',
        'set.general.target_games_help': 'Comma-separated game names/slugs (leave blank to farm all active campaigns)',
        'inv.mine': '⛏️ Mine This',
        'inv.mining': '✓ Mining',
        'set.general.proxy': 'Proxy Settings', 'set.general.proxy_help': 'HTTP proxy address (e.g. http://192.168.1.1:7890)',
        'set.general.language': 'Language',
        'set.mining.title': 'Mining Strategy',
        'set.mining.smart_priority': 'Smart Priority',
        'set.mining.smart_desc': 'Team drops first, General auto-follows',
        'set.mining.manual': 'Manual Mode',
        'set.mining.manual_desc': 'Manually select campaigns to mine',
        'set.actions.title': 'Actions', 'set.actions.start': 'Start Mining', 'set.actions.stop': 'Stop Mining',
        'set.actions.reload': 'Reload', 'set.actions.save': 'Save Settings', 'set.actions.saved': '✓ Saved',
        'set.actions.test_proxy': 'Test Proxy', 'set.actions.testing': 'Testing...',
        'set.actions.proxy_ok': '✓ Proxy connection successful', 'set.actions.proxy_fail': '✗ Proxy connection failed',
        'help.about.title': 'About KickHarvest',
        'help.about.text': 'Automatically mines timed Kick drops without downloading stream data.',
        'help.howto.title': 'How to Use',
        'help.howto.step1': 'Place your Kick session_token in a cookies.txt file',
        'help.howto.step2': 'Start the container, the miner will auto-run',
        'help.howto.step3': 'View all available campaigns in the Inventory tab',
        'help.howto.step4': 'Configure mining strategy and proxy in Settings',
        'help.howto.step5': 'Monitor progress in Main and Inventory tabs',
        'help.features.title': 'Features',
        'help.features.f1': 'Smart priority - Team drops first, General auto-follows',
        'help.features.f2': 'HTTP proxy support',
        'help.features.f3': 'Track multiple channels simultaneously',
        'help.features.f4': 'Automatic channel switching',
        'help.features.f5': 'Real-time progress tracking',
        'help.features.f6': 'One-click reward claiming',
        'help.notes.title': 'Notes',
        'help.notes.n1': 'Do not watch streams on the same account while mining',
        'help.notes.n2': 'Keep your cookies.txt and settings.json files secure',
        'main.pill.queue': '🎯 Queue ({count}): {name} → …',
        'main.pill.locked': '🎯 Locked: {name}',
        'main.pill.clear_queue': 'Clear queue',
        'main.progress.queued': '{count} queued',
        'main.progress.move_up': 'Move up',
        'main.progress.move_down': 'Move down',
        'main.progress.remove_queue': 'Remove from queue',
        'inv.priority.team': '🎯 Team',
        'inv.priority.general': '🌐 General',
        'inv.queue_add': '+ Queue',
        'set.actions.proxy_empty': 'Please enter a proxy address',
    },
    es: {
        'header.initializing': 'Inicializando...',
        'header.running': '● En ejecución',
        'header.waiting': '⏳ Esperando',
        'header.stopped': '● Detenido',
        'header.auto': 'AUTO',
        'header.manual': 'Manual',
        'header.language': 'Idioma:',
        'header.connected': '● Conectado',
        'tabs.main': 'Principal', 'tabs.inventory': 'Inventario', 'tabs.settings': 'Ajustes', 'tabs.help': 'Ayuda',
        'main.cookies.title': 'Estado de Cookies',
        'main.cookies.valid': '✓ Cookies válidas',
        'main.cookies.invalid': '✗ Sin Cookies',
        'main.cookies.refresh': 'Actualizar campañas',
        'main.profile.level': 'Nivel {level}',
        'main.profile.xp': '{current} / {total} XP ({pct}% para el siguiente nivel)',
        'main.profile.total_xp': '{total} XP totales',
        'main.profile.streak': 'Racha: {days}d',
        'main.profile.filter': '🎯 Filtro objetivo: {games}',
        'main.progress.title': 'Progreso de Campaña',
        'main.progress.active_campaigns': 'Campañas activas',
        'main.progress.next_reward': 'Siguiente recompensa: {name}',
        'main.progress.no_drop': 'No hay drop activo',
        'main.progress.manual_mode': 'Modo manual: Minando',
        'main.progress.return_auto': 'Volver al modo automático',
        'main.progress.minutes': '{current} / {required} minutos',
        'main.progress.remaining': 'Tiempo restante: {time}',
        'main.console.title': 'Registros',
        'main.channels.title': 'Canales',
        'main.channels.no_channels': 'Aún no hay canales seguidos...',
        'main.channels.watching': 'VIENDO',
        'main.channels.viewers': 'espectadores',
        'main.wanted.title': 'Cola de Drops',
        'main.wanted.empty': 'No hay drops en cola...',
        'inv.filters.active': 'Activas', 'inv.filters.upcoming': 'Próximas', 'inv.filters.expired': 'Expiradas',
        'inv.filters.finished': 'Finalizadas',
        'inv.filters.search': 'Escribe para buscar categorías...', 'inv.filters.clear': 'Limpiar filtros',
        'inv.empty': 'Aún no hay campañas cargadas...',
        'inv.no_match': 'Ninguna campaña coincide con los filtros.',
        'inv.status.active': 'Activa', 'inv.status.upcoming': 'Próxima', 'inv.status.expired': 'Expirada',
        'inv.ends': 'Termina: {time}',
        'inv.starts': 'Empieza: {time}',
        'inv.progress_unit': '{current} / {required} min ({pct}%)',
        'inv.claimed': 'Reclamado', 'inv.claim': 'Reclamar',
        'inv.claimed_of': '{claimed} / {total} reclamados',
        'inv.upcoming_info': 'Próxima · {count} recompensas',
        'inv.expired_info': 'Expirada · {unclaimed} / {total} sin reclamar',
        'inv.expired_all_claimed': 'Expirada · {total} / {total} todo reclamado',
        'inv.not_completed': 'Sin completar',
        'inv.claimed_not_completed': '{claimed} / {total} reclamados · Sin completar',
        'inv.unclaimed_not_completed': '{claimed} / {total} sin reclamar · Sin completar',
        'set.general.title': 'General', 'set.general.dark_mode': 'Modo oscuro', 'set.general.auto_claim': 'Reclamar recompensas automáticamente',
        'set.general.target_games': 'Filtro de juegos objetivo',
        'set.general.target_games_help': 'Nombres o slugs separados por comas (déjalo vacío para farmear todo)',
        'inv.mine': '⛏️ Minar esto',
        'inv.mining': '✓ Minando',
        'set.general.proxy': 'Ajustes de Proxy', 'set.general.proxy_help': 'Dirección proxy HTTP (ej. http://192.168.1.1:7890)',
        'set.general.language': 'Idioma',
        'set.mining.title': 'Estrategia de Minado',
        'set.mining.smart_priority': 'Prioridad inteligente',
        'set.mining.smart_desc': 'Primero drops de equipo, luego generales automáticamente',
        'set.mining.manual': 'Modo manual',
        'set.mining.manual_desc': 'Seleccionar campañas manualmente para minar',
        'set.actions.title': 'Acciones', 'set.actions.start': 'Iniciar minado', 'set.actions.stop': 'Detener minado',
        'set.actions.reload': 'Recargar', 'set.actions.save': 'Guardar ajustes', 'set.actions.saved': '✓ Guardado',
        'set.actions.test_proxy': 'Probar Proxy', 'set.actions.testing': 'Probando...',
        'set.actions.proxy_ok': '✓ Conexión proxy exitosa', 'set.actions.proxy_fail': '✗ Error de conexión proxy',
        'help.about.title': 'Acerca de KickHarvest',
        'help.about.text': 'Mina automáticamente drops por tiempo en Kick sin descargar el video del directo.',
        'help.howto.title': 'Cómo usar',
        'help.howto.step1': 'Coloca tu session_token de Kick en un archivo cookies.txt',
        'help.howto.step2': 'Inicia el contenedor, el minero arrancará automáticamente',
        'help.howto.step3': 'Consulta todas las campañas disponibles en la pestaña Inventario',
        'help.howto.step4': 'Configura la estrategia de minado y el proxy en Ajustes',
        'help.howto.step5': 'Supervisa el progreso en las pestañas Principal e Inventario',
        'help.features.title': 'Características',
        'help.features.f1': 'Prioridad inteligente - Primero drops de equipo, luego generales',
        'help.features.f2': 'Soporte para proxy HTTP',
        'help.features.f3': 'Seguimiento de múltiples canales simultáneamente',
        'help.features.f4': 'Cambio automático de canal',
        'help.features.f5': 'Seguimiento de progreso en tiempo real',
        'help.features.f6': 'Reclamo de recompensas en un clic',
        'help.notes.title': 'Notas',
        'help.notes.n1': 'No veas directos en la misma cuenta mientras minas',
        'help.notes.n2': 'Mantén seguros tus archivos cookies.txt y settings.json',
        'main.pill.queue': '🎯 Cola ({count}): {name} → …',
        'main.pill.locked': '🎯 Fijado: {name}',
        'main.pill.clear_queue': 'Vaciar cola',
        'main.progress.queued': '{count} en cola',
        'main.progress.move_up': 'Subir',
        'main.progress.move_down': 'Bajar',
        'main.progress.remove_queue': 'Quitar de la cola',
        'inv.priority.team': '🎯 Equipo',
        'inv.priority.general': '🌐 General',
        'inv.queue_add': '+ Cola',
        'set.actions.proxy_empty': 'Introduce una dirección de proxy',
    },
    ru: {
        'header.initializing': 'Инициализация...',
        'header.running': '● Работает',
        'header.waiting': '⏳ Ожидание',
        'header.stopped': '● Остановлен',
        'header.auto': 'АВТО',
        'header.manual': 'Вручную',
        'header.language': 'Язык:',
        'header.connected': '● Подключено',
        'tabs.main': 'Главная', 'tabs.inventory': 'Инвентарь', 'tabs.settings': 'Настройки', 'tabs.help': 'Помощь',
        'main.cookies.title': 'Статус Cookies',
        'main.cookies.valid': '✓ Cookies действительны',
        'main.cookies.invalid': '✗ Нет Cookies',
        'main.cookies.refresh': 'Обновить кампании',
        'main.profile.level': 'Уровень {level}',
        'main.profile.xp': '{current} / {total} XP ({pct}% до след. уровня)',
        'main.profile.total_xp': 'Всего XP: {total}',
        'main.profile.streak': 'Серия: {days} дн.',
        'main.profile.filter': '🎯 Фильтр игр: {games}',
        'main.progress.title': 'Прогресс кампании',
        'main.progress.active_campaigns': 'Активные кампании',
        'main.progress.next_reward': 'След. награда: {name}',
        'main.progress.no_drop': 'Нет активного дропа',
        'main.progress.manual_mode': 'Ручной режим: Фарм',
        'main.progress.return_auto': 'Вернуться в авто-режим',
        'main.progress.minutes': '{current} / {required} минут',
        'main.progress.remaining': 'Осталось: {time}',
        'main.console.title': 'Логи',
        'main.channels.title': 'Каналы',
        'main.channels.no_channels': 'Нет отслеживаемых каналов...',
        'main.channels.watching': 'СМОТРИТ',
        'main.channels.viewers': 'зрителей',
        'main.wanted.title': 'Очередь дропов',
        'main.wanted.empty': 'Очередь пуста...',
        'inv.filters.active': 'Активные', 'inv.filters.upcoming': 'Скоро', 'inv.filters.expired': 'Истекшие',
        'inv.filters.finished': 'Завершённые',
        'inv.filters.search': 'Поиск по категориям...', 'inv.filters.clear': 'Сбросить фильтры',
        'inv.empty': 'Кампании ещё не загружены...',
        'inv.no_match': 'Нет подходящих кампаний.',
        'inv.status.active': 'Активна', 'inv.status.upcoming': 'Скоро', 'inv.status.expired': 'Истекла',
        'inv.ends': 'Конец: {time}',
        'inv.starts': 'Начало: {time}',
        'inv.progress_unit': '{current} / {required} мин ({pct}%)',
        'inv.claimed': 'Получено', 'inv.claim': 'Забрать',
        'inv.claimed_of': '{claimed} / {total} получено',
        'inv.upcoming_info': 'Скоро · {count} наград',
        'inv.expired_info': 'Истекла · {unclaimed} / {total} не получено',
        'inv.expired_all_claimed': 'Истекла · {total} / {total} всё получено',
        'inv.not_completed': 'Не завершено',
        'inv.claimed_not_completed': '{claimed} / {total} получено · Не завершено',
        'inv.unclaimed_not_completed': '{claimed} / {total} не получено · Не завершено',
        'set.general.title': 'Общие', 'set.general.dark_mode': 'Тёмная тема', 'set.general.auto_claim': 'Авто-сбор наград',
        'set.general.target_games': 'Фильтр целевых игр',
        'set.general.target_games_help': 'Названия или slug через запятую (пусто = фармить все)',
        'inv.mine': '⛏️ Фармить',
        'inv.mining': '✓ Фармится',
        'set.general.proxy': 'Настройки прокси', 'set.general.proxy_help': 'HTTP прокси (напр. http://192.168.1.1:7890)',
        'set.general.language': 'Язык',
        'set.mining.title': 'Стратегия фарма',
        'set.mining.smart_priority': 'Умный приоритет',
        'set.mining.smart_desc': 'Сначала командные дропы, затем общие',
        'set.mining.manual': 'Ручной режим',
        'set.mining.manual_desc': 'Выбор кампаний для фарма вручную',
        'set.actions.title': 'Действия', 'set.actions.start': 'Запустить фарм', 'set.actions.stop': 'Остановить фарм',
        'set.actions.reload': 'Перезагрузить', 'set.actions.save': 'Сохранить', 'set.actions.saved': '✓ Сохранено',
        'set.actions.test_proxy': 'Проверить прокси', 'set.actions.testing': 'Проверка...',
        'set.actions.proxy_ok': '✓ Прокси подключён', 'set.actions.proxy_fail': '✗ Ошибка прокси',
        'help.about.title': 'О KickHarvest',
        'help.about.text': 'Автоматически фармит временные дропы Kick без загрузки видеопотока.',
        'help.howto.title': 'Как использовать',
        'help.howto.step1': 'Поместите ваш session_token Kick в файл cookies.txt',
        'help.howto.step2': 'Запустите контейнер — майнер стартует автоматически',
        'help.howto.step3': 'Просматривайте доступные кампании во вкладке Инвентарь',
        'help.howto.step4': 'Настройте стратегию и прокси в Настройках',
        'help.howto.step5': 'Отслеживайте прогресс на Главной и в Инвентаре',
        'help.features.title': 'Возможности',
        'help.features.f1': 'Умный приоритет — сначала командные, затем общие дропы',
        'help.features.f2': 'Поддержка HTTP прокси',
        'help.features.f3': 'Отслеживание нескольких каналов одновременно',
        'help.features.f4': 'Автоматическое переключение каналов',
        'help.features.f5': 'Отслеживание прогресса в реальном времени',
        'help.features.f6': 'Получение наград в один клик',
        'help.notes.title': 'Примечания',
        'help.notes.n1': 'Не смотрите стримы на том же аккаунте во время фарма',
        'help.notes.n2': 'Храните файлы cookies.txt и settings.json в безопасности',
        'main.pill.queue': '🎯 Очередь ({count}): {name} → …',
        'main.pill.locked': '🎯 Закреплено: {name}',
        'main.pill.clear_queue': 'Очистить очередь',
        'main.progress.queued': '{count} в очереди',
        'main.progress.move_up': 'Вверх',
        'main.progress.move_down': 'Вниз',
        'main.progress.remove_queue': 'Удалить из очереди',
        'inv.priority.team': '🎯 Команда',
        'inv.priority.general': '🌐 Общие',
        'inv.queue_add': '+ В очередь',
        'set.actions.proxy_empty': 'Введите адрес прокси',
    },
    pt: {
        'header.initializing': 'Inicializando...',
        'header.running': '● Em execução',
        'header.waiting': '⏳ Aguardando',
        'header.stopped': '● Parado',
        'header.auto': 'AUTO',
        'header.manual': 'Manual',
        'header.language': 'Idioma:',
        'header.connected': '● Conectado',
        'tabs.main': 'Principal', 'tabs.inventory': 'Inventário', 'tabs.settings': 'Configurações', 'tabs.help': 'Ajuda',
        'main.cookies.title': 'Status dos Cookies',
        'main.cookies.valid': '✓ Cookies válidos',
        'main.cookies.invalid': '✗ Sem Cookies',
        'main.cookies.refresh': 'Atualizar campanhas',
        'main.profile.level': 'Nível {level}',
        'main.profile.xp': '{current} / {total} XP ({pct}% para o próximo nível)',
        'main.profile.total_xp': '{total} XP totais',
        'main.profile.streak': 'Sequência: {days}d',
        'main.profile.filter': '🎯 Filtro alvo: {games}',
        'main.progress.title': 'Progresso da Campanha',
        'main.progress.active_campaigns': 'Campanhas ativas',
        'main.progress.next_reward': 'Próxima recompensa: {name}',
        'main.progress.no_drop': 'Nenhum drop ativo',
        'main.progress.manual_mode': 'Modo manual: Minerando',
        'main.progress.return_auto': 'Voltar ao modo automático',
        'main.progress.minutes': '{current} / {required} minutos',
        'main.progress.remaining': 'Tempo restante: {time}',
        'main.console.title': 'Registros',
        'main.channels.title': 'Canais',
        'main.channels.no_channels': 'Nenhum canal acompanhado ainda...',
        'main.channels.watching': 'ASSISTINDO',
        'main.channels.viewers': 'espectadores',
        'main.wanted.title': 'Fila de Drops',
        'main.wanted.empty': 'Nenhum drop na fila...',
        'inv.filters.active': 'Ativas', 'inv.filters.upcoming': 'Em breve', 'inv.filters.expired': 'Expiradas',
        'inv.filters.finished': 'Concluídas',
        'inv.filters.search': 'Digite para buscar categorias...', 'inv.filters.clear': 'Limpar filtros',
        'inv.empty': 'Nenhuma campanha carregada ainda...',
        'inv.no_match': 'Nenhuma campanha corresponde aos filtros.',
        'inv.status.active': 'Ativa', 'inv.status.upcoming': 'Em breve', 'inv.status.expired': 'Expirada',
        'inv.ends': 'Termina: {time}',
        'inv.starts': 'Começa: {time}',
        'inv.progress_unit': '{current} / {required} min ({pct}%)',
        'inv.claimed': 'Resgatado', 'inv.claim': 'Resgatar',
        'inv.claimed_of': '{claimed} / {total} resgatados',
        'inv.upcoming_info': 'Em breve · {count} recompensas',
        'inv.expired_info': 'Expirada · {unclaimed} / {total} não resgatados',
        'inv.expired_all_claimed': 'Expirada · {total} / {total} todos resgatados',
        'inv.not_completed': 'Não concluído',
        'inv.claimed_not_completed': '{claimed} / {total} resgatados · Não concluído',
        'inv.unclaimed_not_completed': '{claimed} / {total} não resgatados · Não concluído',
        'set.general.title': 'Geral', 'set.general.dark_mode': 'Modo escuro', 'set.general.auto_claim': 'Resgatar recompensas automaticamente',
        'set.general.target_games': 'Filtro de jogos alvo',
        'set.general.target_games_help': 'Nomes ou slugs separados por vírgula (deixe em branco para farmar tudo)',
        'inv.mine': '⛏️ Minerar este',
        'inv.mining': '✓ Minerando',
        'set.general.proxy': 'Configurações de Proxy', 'set.general.proxy_help': 'Endereço de proxy HTTP (ex: http://192.168.1.1:7890)',
        'set.general.language': 'Idioma',
        'set.mining.title': 'Estratégia de Mineração',
        'set.mining.smart_priority': 'Prioridade inteligente',
        'set.mining.smart_desc': 'Drops de equipe primeiro, gerais automaticamente depois',
        'set.mining.manual': 'Modo manual',
        'set.mining.manual_desc': 'Selecionar campanhas manualmente para minerar',
        'set.actions.title': 'Ações', 'set.actions.start': 'Iniciar mineração', 'set.actions.stop': 'Parar mineração',
        'set.actions.reload': 'Recarregar', 'set.actions.save': 'Salvar configurações', 'set.actions.saved': '✓ Salvo',
        'set.actions.test_proxy': 'Testar Proxy', 'set.actions.testing': 'Testando...',
        'set.actions.proxy_ok': '✓ Conexão proxy bem-sucedida', 'set.actions.proxy_fail': '✗ Falha na conexão proxy',
        'help.about.title': 'Sobre o KickHarvest',
        'help.about.text': 'Minera automaticamente drops por tempo na Kick sem baixar dados de vídeo.',
        'help.howto.title': 'Como usar',
        'help.howto.step1': 'Coloque seu session_token da Kick em um arquivo cookies.txt',
        'help.howto.step2': 'Inicie o contêiner, o minerador será executado automaticamente',
        'help.howto.step3': 'Veja todas as campanhas disponíveis na aba Inventário',
        'help.howto.step4': 'Configure a estratégia de mineração e proxy em Configurações',
        'help.howto.step5': 'Acompanhe o progresso nas abas Principal e Inventário',
        'help.features.title': 'Recursos',
        'help.features.f1': 'Prioridade inteligente - Drops de equipe primeiro, gerais em seguida',
        'help.features.f2': 'Suporte a proxy HTTP',
        'help.features.f3': 'Acompanhamento de vários canais simultaneamente',
        'help.features.f4': 'Troca automática de canal',
        'help.features.f5': 'Acompanhamento de progresso em tempo real',
        'help.features.f6': 'Resgate de recompensas em um clique',
        'help.notes.title': 'Notas',
        'help.notes.n1': 'Não assista transmissões na mesma conta enquanto minera',
        'help.notes.n2': 'Mantenha seus arquivos cookies.txt e settings.json seguros',
        'main.pill.queue': '🎯 Fila ({count}): {name} → …',
        'main.pill.locked': '🎯 Fixado: {name}',
        'main.pill.clear_queue': 'Limpar fila',
        'main.progress.queued': '{count} na fila',
        'main.progress.move_up': 'Subir',
        'main.progress.move_down': 'Descer',
        'main.progress.remove_queue': 'Remover da fila',
        'inv.priority.team': '🎯 Equipe',
        'inv.priority.general': '🌐 Geral',
        'inv.queue_add': '+ Fila',
        'set.actions.proxy_empty': 'Digite um endereço de proxy',
    },
    fr: {
        'header.initializing': 'Initialisation...',
        'header.running': '● En cours',
        'header.waiting': '⏳ En attente',
        'header.stopped': '● Arrêté',
        'header.auto': 'AUTO',
        'header.manual': 'Manuel',
        'header.language': 'Langue :',
        'header.connected': '● Connecté',
        'tabs.main': 'Accueil', 'tabs.inventory': 'Inventaire', 'tabs.settings': 'Paramètres', 'tabs.help': 'Aide',
        'main.cookies.title': 'État des Cookies',
        'main.cookies.valid': '✓ Cookies valides',
        'main.cookies.invalid': '✗ Aucun cookie',
        'main.cookies.refresh': 'Actualiser les campagnes',
        'main.profile.level': 'Niveau {level}',
        'main.profile.xp': '{current} / {total} XP ({pct}% avant le niveau suivant)',
        'main.profile.total_xp': '{total} XP au total',
        'main.profile.streak': 'Série : {days}j',
        'main.profile.filter': '🎯 Filtre cible : {games}',
        'main.progress.title': 'Progression de Campagne',
        'main.progress.active_campaigns': 'Campagnes actives',
        'main.progress.next_reward': 'Prochaine récompense : {name}',
        'main.progress.no_drop': 'Aucun drop actif',
        'main.progress.manual_mode': 'Mode manuel : Minage',
        'main.progress.return_auto': 'Revenir au mode automatique',
        'main.progress.minutes': '{current} / {required} minutes',
        'main.progress.remaining': 'Temps restant : {time}',
        'main.console.title': 'Journaux',
        'main.channels.title': 'Chaînes',
        'main.channels.no_channels': 'Aucune chaîne suivie pour le moment...',
        'main.channels.watching': 'EN COURS',
        'main.channels.viewers': 'spectateurs',
        'main.wanted.title': 'File de Drops',
        'main.wanted.empty': 'Aucun drop en file d\'attente...',
        'inv.filters.active': 'Actives', 'inv.filters.upcoming': 'À venir', 'inv.filters.expired': 'Expirées',
        'inv.filters.finished': 'Terminées',
        'inv.filters.search': 'Rechercher des catégories...', 'inv.filters.clear': 'Effacer les filtres',
        'inv.empty': 'Aucune campagne chargée...',
        'inv.no_match': 'Aucune campagne ne correspond aux filtres.',
        'inv.status.active': 'Active', 'inv.status.upcoming': 'À venir', 'inv.status.expired': 'Expirée',
        'inv.ends': 'Fin : {time}',
        'inv.starts': 'Début : {time}',
        'inv.progress_unit': '{current} / {required} min ({pct}%)',
        'inv.claimed': 'Récupéré', 'inv.claim': 'Récupérer',
        'inv.claimed_of': '{claimed} / {total} récupérés',
        'inv.upcoming_info': 'À venir · {count} récompenses',
        'inv.expired_info': 'Expirée · {unclaimed} / {total} non récupérés',
        'inv.expired_all_claimed': 'Expirée · {total} / {total} tout récupéré',
        'inv.not_completed': 'Non terminé',
        'inv.claimed_not_completed': '{claimed} / {total} récupérés · Non terminé',
        'inv.unclaimed_not_completed': '{claimed} / {total} non récupérés · Non terminé',
        'set.general.title': 'Général', 'set.general.dark_mode': 'Mode sombre', 'set.general.auto_claim': 'Récupérer automatiquement',
        'set.general.target_games': 'Filtre de jeux cibles',
        'set.general.target_games_help': 'Noms ou slugs séparés par des virgules (laisser vide pour tout farmer)',
        'inv.mine': '⛏️ Miner ceci',
        'inv.mining': '✓ En cours',
        'set.general.proxy': 'Paramètres Proxy', 'set.general.proxy_help': 'Adresse proxy HTTP (ex. http://192.168.1.1:7890)',
        'set.general.language': 'Langue',
        'set.mining.title': 'Stratégie de Minage',
        'set.mining.smart_priority': 'Priorité intelligente',
        'set.mining.smart_desc': 'Drops d\'équipe d\'abord, généraux ensuite',
        'set.mining.manual': 'Mode manuel',
        'set.mining.manual_desc': 'Sélectionner manuellement les campagnes à miner',
        'set.actions.title': 'Actions', 'set.actions.start': 'Démarrer', 'set.actions.stop': 'Arrêter',
        'set.actions.reload': 'Recharger', 'set.actions.save': 'Enregistrer', 'set.actions.saved': '✓ Enregistré',
        'set.actions.test_proxy': 'Tester le Proxy', 'set.actions.testing': 'Test en cours...',
        'set.actions.proxy_ok': '✓ Connexion proxy réussie', 'set.actions.proxy_fail': '✗ Échec de connexion proxy',
        'help.about.title': 'À propos de KickHarvest',
        'help.about.text': 'Mine automatiquement les drops temporaires Kick sans télécharger le flux vidéo.',
        'help.howto.title': 'Utilisation',
        'help.howto.step1': 'Placez votre session_token Kick dans un fichier cookies.txt',
        'help.howto.step2': 'Démarrez le conteneur, le mineur se lancera automatiquement',
        'help.howto.step3': 'Consultez toutes les campagnes disponibles dans l\'onglet Inventaire',
        'help.howto.step4': 'Configurez la stratégie et le proxy dans Paramètres',
        'help.howto.step5': 'Suivez la progression dans Accueil et Inventaire',
        'help.features.title': 'Fonctionnalités',
        'help.features.f1': 'Priorité intelligente - Drops d\'équipe d\'abord, généraux ensuite',
        'help.features.f2': 'Prise en charge du proxy HTTP',
        'help.features.f3': 'Suivi de plusieurs chaînes simultanément',
        'help.features.f4': 'Changement automatique de chaîne',
        'help.features.f5': 'Suivi de progression en temps réel',
        'help.features.f6': 'Récupération des récompenses en un clic',
        'help.notes.title': 'Notes',
        'help.notes.n1': 'Ne regardez pas de streams sur le même compte pendant le minage',
        'help.notes.n2': 'Gardez vos fichiers cookies.txt et settings.json en sécurité',
        'main.pill.queue': '🎯 File ({count}) : {name} → …',
        'main.pill.locked': '🎯 Verrouillé : {name}',
        'main.pill.clear_queue': 'Vider la file',
        'main.progress.queued': '{count} en file',
        'main.progress.move_up': 'Monter',
        'main.progress.move_down': 'Descendre',
        'main.progress.remove_queue': 'Retirer de la file',
        'inv.priority.team': '🎯 Équipe',
        'inv.priority.general': '🌐 Général',
        'inv.queue_add': '+ File',
        'set.actions.proxy_empty': 'Veuillez saisir une adresse proxy',
    },
    zh: {
        'header.initializing': '初始化中...',
        'header.running': '● 运行中',
        'header.waiting': '⏳ 等待中',
        'header.stopped': '● 已停止',
        'header.auto': '自动',
        'header.manual': '手动',
        'header.language': '语言:',
        'header.connected': '● 已连接',
        'tabs.main': '主页', 'tabs.inventory': '活动', 'tabs.settings': '设置', 'tabs.help': '帮助',
        'main.cookies.title': 'Cookie 状态',
        'main.cookies.valid': '✓ Cookies 有效',
        'main.cookies.invalid': '✗ 未找到 Cookies',
        'main.cookies.refresh': '刷新活动',
        'main.profile.level': '等级 {level}',
        'main.profile.xp': '{current} / {total} XP ({pct}% 升级)',
        'main.profile.total_xp': '总 XP: {total}',
        'main.profile.streak': '连签: {days} 天',
        'main.profile.filter': '🎯 目标游戏: {games}',
        'main.progress.title': '当前进度',
        'main.progress.active_campaigns': '进行中活动',
        'main.progress.next_reward': '下一个奖励: {name}',
        'main.progress.no_drop': '暂无活跃的 Drop',
        'main.progress.manual_mode': '手动模式: 挖掘',
        'main.progress.return_auto': '返回自动模式',
        'main.progress.minutes': '{current} / {required} 分钟',
        'main.progress.remaining': '剩余时间: {time}',
        'main.console.title': '日志',
        'main.channels.title': '频道',
        'main.channels.no_channels': '暂无追踪的频道...',
        'main.channels.watching': '观看中',
        'main.channels.viewers': '观众',
        'main.wanted.title': '目标队列',
        'main.wanted.empty': '暂无目标 Drop...',
        'inv.filters.active': '进行中',
        'inv.filters.upcoming': '即将开始',
        'inv.filters.expired': '已过期',
        'inv.filters.finished': '已完成',
        'inv.filters.search': '输入分类名称搜索...',
        'inv.filters.clear': '清除筛选',
        'inv.empty': '暂无活动数据...',
        'inv.no_match': '没有匹配的活动',
        'inv.status.active': '进行中',
        'inv.status.upcoming': '即将开始',
        'inv.status.expired': '已过期',
        'inv.ends': '结束: {time}',
        'inv.starts': '开始: {time}',
        'inv.progress_unit': '{current} / {required} 分钟 ({pct}%)',
        'inv.claimed': '已领取',
        'inv.claim': '领取',
        'inv.claimed_of': '{claimed} / {total} 已领取',
        'inv.upcoming_info': '即将开始 · {count} 个奖励',
        'inv.expired_info': '已过期 · {unclaimed} / {total} 未领取',
        'inv.expired_all_claimed': '已过期 · {total} / {total} 已全部领取',
        'inv.not_completed': '未完成',
        'inv.claimed_not_completed': '{claimed} / {total} 已领取 · 未完成',
        'inv.unclaimed_not_completed': '{claimed} / {total} 未领取 · 未完成',
        'set.general.title': '通用',
        'set.general.dark_mode': '暗色模式',
        'set.general.auto_claim': '自动领取奖励',
        'set.general.target_games': '目标游戏过滤',
        'set.general.target_games_help': '逗号分隔游戏名或 slug（留空表示挖掘所有活动）',
        'inv.mine': '⛏️ 挖掘此活动',
        'inv.mining': '✓ 正在挖掘',
        'set.general.proxy': '代理设置',
        'set.general.proxy_help': 'HTTP 代理地址 (例: http://192.168.1.1:7890)',
        'set.general.language': '语言',
        'set.mining.title': '挖矿策略',
        'set.mining.smart_priority': '智能优先级',
        'set.mining.smart_desc': 'Team 掉宝优先，General 自动跟进',
        'set.mining.manual': '手动模式',
        'set.mining.manual_desc': '手动选择要挖的活动',
        'set.actions.title': '操作',
        'set.actions.start': '启动挖掘',
        'set.actions.stop': '停止挖掘',
        'set.actions.reload': '重新加载',
        'set.actions.save': '保存设置',
        'set.actions.saved': '✓ 已保存',
        'set.actions.test_proxy': '测试代理',
        'set.actions.testing': '测试中...',
        'set.actions.proxy_ok': '✓ 代理连接成功',
        'set.actions.proxy_fail': '✗ 代理连接失败',
        'help.about.title': '关于 KickHarvest',
        'help.about.text': '本应用自动挖掘 Kick 平台的限时 Drop 奖励，无需下载直播流数据。',
        'help.howto.title': '使用方法',
        'help.howto.step1': '将 Kick 的 session_token 放入 cookies.txt 文件',
        'help.howto.step2': '启动容器，挖掘器会自动开始运行',
        'help.howto.step3': '在「活动」标签页查看所有可用活动',
        'help.howto.step4': '在「设置」中配置挖矿策略和代理',
        'help.howto.step5': '在「主页」和「活动」标签页监控进度',
        'help.features.title': '功能特性',
        'help.features.f1': '智能优先级 - Team 掉宝优先，General 自动跟进',
        'help.features.f2': '支持 HTTP 代理',
        'help.features.f3': '同时跟踪多个频道',
        'help.features.f4': '自动频道切换',
        'help.features.f5': '实时进度追踪',
        'help.features.f6': '一键领取奖励',
        'help.notes.title': '注意事项',
        'help.notes.n1': '挖掘期间请勿在同一账号上观看直播',
        'help.notes.n2': '请妥善保管 cookies.txt 和 settings.json 文件',
        'main.pill.queue': '🎯 队列 ({count}): {name} → …',
        'main.pill.locked': '🎯 已锁定: {name}',
        'main.pill.clear_queue': '清空队列',
        'main.progress.queued': '{count} 个排队中',
        'main.progress.move_up': '上移',
        'main.progress.move_down': '下移',
        'main.progress.remove_queue': '移出队列',
        'inv.priority.team': '🎯 Team',
        'inv.priority.general': '🌐 通用',
        'inv.queue_add': '+ 队列',
        'set.actions.proxy_empty': '请输入代理地址',
    }
};

const state = { lang: 'en', dark_mode: true, proxy: '', mining_strategy: 'smart_priority', campaigns: {}, target_games: [], target_games_raw: '', target_campaign_id: '', campaign_queue: [], profile: null, lastLogCount: 0, lastLogKey: '', lastFilterKey: '', lastChannelsKey: '', lastCampaignsKey: '', lastProfileKey: '' };
const t = (key, r = {}) => { let s = i18n[state.lang]?.[key] || i18n.en[key] || key; Object.entries(r).forEach(([k,v]) => s = s.replaceAll(`{${k}}`, v)); return s; };

function applyI18n() {
    document.querySelectorAll('[data-i18n]').forEach(el => { const k = el.getAttribute('data-i18n'); const v = t(k); if (v) el.textContent = v; });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => { const k = el.getAttribute('data-i18n-ph'); const v = t(k); if (v) el.placeholder = v; });
}

// ==================== Image Helper ====================
function imgUrl(url) {
    if (!url) return '';
    if (url.startsWith('/api/')) return url;
    if (url.startsWith('http')) return '/api/image_proxy?url=' + encodeURIComponent(url);
    return '/api/image_proxy?url=' + encodeURIComponent('https://files.kick.com/' + url.replace(/^\//, ''));
}

function makeImg(src, alt, cls) {
    const img = document.createElement('img');
    img.src = imgUrl(src); img.alt = alt || ''; if (cls) img.className = cls;
    img.onerror = () => { img.style.display = 'none'; };
    return img;
}

function el(tag, attrs = {}, text, cb) {
    const e = document.createElement(tag);
    Object.entries(attrs).forEach(([k,v]) => k === 'class' ? e.className = v : e.setAttribute(k, v));
    if (text != null) e.textContent = text;
    if (cb) cb(e);
    return e;
}

const ICONS = {
    up: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10l4-4 4 4"/></svg>',
    down: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>',
    close: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
};

function makeIconBtn(iconName, cls, title, onClick, disabled = false) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = cls;
    btn.title = title;
    btn.disabled = disabled;
    btn.innerHTML = ICONS[iconName] || '';
    if (!disabled && onClick) btn.onclick = onClick;
    return btn;
}

// ==================== Tab Navigation ====================
document.querySelectorAll('.tab-button').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-button').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.tab + '-tab').classList.add('active');
    });
});
document.getElementById('brand-home')?.addEventListener('click', () => {
    document.querySelector('.tab-button[data-tab="main"]')?.click();
    window.scrollTo({top: 0, behavior: 'smooth'});
});

// ==================== Data Fetching ====================

// 版本检测
async function fetchAndDisplayVersion() {
    try {
        const response = await fetch('/api/version');
        if (!response.ok) throw new Error('Failed to fetch version');

        const data = await response.json();
        const versionElement = document.getElementById('current-version');
        if (versionElement) {
            let versionText = data.current_version;
            // 如果当前版本是最新的，显示 (latest)
            if (data.latest_version && data.current_version === data.latest_version) {
                versionText += ' (latest)';
            }
            versionElement.textContent = versionText;
        }

        // 显示更新提示
        if (data.update_available && data.latest_version) {
            const updateIndicator = document.getElementById('footer-update-indicator');
            const latestVersionSpan = document.getElementById('latest-version');
            const updateLink = document.getElementById('footer-update-link');

            if (updateIndicator && latestVersionSpan && updateLink) {
                latestVersionSpan.textContent = data.latest_version;
                updateLink.href = data.download_url;
                updateIndicator.style.display = 'inline-block';
            }
        }
    } catch (error) {
        console.warn('Could not fetch version information:', error);
        const versionElement = document.getElementById('current-version');
        if (versionElement && versionElement.textContent === 'Loading...') {
            versionElement.textContent = 'Unknown';
        }
    }
}

// 页面加载时获取版本信息
fetchAndDisplayVersion();

async function fetchStatus() {
    try {
        const r = await fetch('/api/status'); if (!r.ok) return;
        const d = await r.json();
        const prevCid = state.target_campaign_id;
        const prevQueue = (state.campaign_queue || []).join(',');
        const prevCamp = state.farmer?.campaign || '';
        const prevGames = (state.target_games || []).join(',');
        state.farmer = d.farmer;  // 保存 farmer 状态
        state.target_games = d.target_games || [];
        state.target_campaign_id = d.target_campaign_id || '';
        state.campaign_queue = d.campaign_queue || (state.target_campaign_id ? [state.target_campaign_id] : []);
        renderTargetFilter();
        const queueChanged = prevQueue !== state.campaign_queue.join(',');
        if (prevCid !== state.target_campaign_id || queueChanged) renderInventory();
        if (
            Object.keys(state.campaigns).length &&
            (prevCid !== state.target_campaign_id ||
             queueChanged ||
             prevCamp !== (state.farmer?.campaign || '') ||
             prevGames !== state.target_games.join(','))
        ) {
            renderProgress();
        }
        const running = d.farmer?.status === 'RUNNING';
        document.getElementById('status-text').textContent = running ? t('header.running') : t('header.stopped');
        document.getElementById('status-text').className = running ? 'status-running' : 'status-stopped';

        // Cookie status
        const cs = document.getElementById('cookie-status');
        cs.textContent = d.authenticated ? t('main.cookies.valid') : t('main.cookies.invalid');
        cs.className = 'cookie-status ' + (d.authenticated ? 'valid' : 'invalid');

        // Channels
        renderChannels(d.priorities || []);

        // Current streamer
        const streamer = d.farmer?.current_streamer;
        const action = d.farmer?.current_action;
        const connEl = document.getElementById('connection-indicator');
        if (streamer) {
            connEl.textContent = '● ' + streamer;
            connEl.className = 'connected watching';
        } else if (running && action === 'Waiting') {
            connEl.textContent = t('header.waiting');
            connEl.className = 'waiting';
        } else if (running) {
            connEl.textContent = t('header.connected');
            connEl.className = 'connected';
        } else {
            connEl.textContent = t('header.stopped');
            connEl.className = 'disconnected';
        }

        // Logs
        if (d.farmer?.logs) renderLogs(d.farmer.logs);
    } catch (e) { console.warn('fetchStatus:', e); }
}

async function fetchCampaigns(force = false) {
    try {
        const r = await fetch('/api/campaigns'); if (!r.ok) return;
        const d = await r.json();
        const key = JSON.stringify(d.campaigns || []);
        if (!force && key === state.lastCampaignsKey) return;
        state.lastCampaignsKey = key;
        state.campaigns = {};
        (d.campaigns || []).forEach(c => { state.campaigns[c.id] = c; });
        renderInventory();
        renderProgress();
        renderTargetFilter();
    } catch (e) { console.warn('fetchCampaigns:', e); }
}

async function fetchProfile(force = false) {
    try {
        const r = await fetch('/api/profile');
        if (!r.ok) return;
        const p = await r.json();
        const key = JSON.stringify(p);
        if (!force && key === state.lastProfileKey) return;
        state.lastProfileKey = key;
        state.profile = p;
        renderProfile();
    } catch (e) { console.warn('fetchProfile:', e); }
}

function renderTargetFilter() {
    const pill = document.getElementById('target-games-pill');
    if (!pill) return;
    const queue = state.campaign_queue || [];
    const headId = queue[0] || state.target_campaign_id || '';
    const locked = headId ? state.campaigns[headId] : null;
    const key = `${state.lang}|${queue.join(',')}|${locked?.name || ''}|${(state.target_games || []).join(',')}`;
    if (key === state.lastFilterKey) return;
    state.lastFilterKey = key;

    pill.innerHTML = '';
    if (queue.length > 0) {
        pill.style.display = 'inline-flex';
        const campName = locked ? locked.name : headId;
        const label = queue.length > 1
            ? t('main.pill.queue', {count: queue.length, name: campName})
            : t('main.pill.locked', {name: campName});
        pill.appendChild(el('span', {}, label));
        pill.appendChild(makeIconBtn('close', 'pill-clear-btn', t('main.pill.clear_queue'), () => queueAction('clear')));
        return;
    }
    if (!state.target_games || !state.target_games.length) {
        pill.style.display = 'none';
        return;
    }
    pill.style.display = 'inline-flex';
    pill.textContent = t('main.profile.filter', {games: state.target_games.join(', ')});
}

async function selectCampaignToMine(campaignId) {
    try {
        const r = await fetch('/api/mine_campaign', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({campaign_id: campaignId || ''}),
        });
        if (r.ok) {
            const res = await r.json();
            state.campaign_queue = res.campaign_queue || [];
            state.target_campaign_id = res.target_campaign_id || '';
            renderTargetFilter();
            renderInventory();
            renderProgress();
            setTimeout(() => { fetchStatus(); fetchCampaigns(true); }, 800);
        }
    } catch (e) { console.warn('selectCampaignToMine:', e); }
}

async function queueAction(action, campaignId = '', direction = '') {
    try {
        const r = await fetch('/api/queue', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({action, campaign_id: campaignId, direction}),
        });
        if (r.ok) {
            const res = await r.json();
            state.campaign_queue = res.campaign_queue || [];
            state.target_campaign_id = res.target_campaign_id || '';
            renderTargetFilter();
            renderInventory();
            renderProgress();
            setTimeout(() => { fetchStatus(); fetchCampaigns(true); }, 800);
        }
    } catch (e) { console.warn('queueAction:', e); }
}

function renderProfile() {
    const box = document.getElementById('profile-card');
    if (!box) return;
    const p = state.profile;
    if (!p || p.level == null) {
        box.style.display = 'none';
        return;
    }
    box.style.display = 'block';
    box.innerHTML = '';

    const top = el('div', {class: 'profile-top'});
    if (p.badge_url) {
        const badgeImg = makeImg(p.badge_url, 'Level ' + p.level, 'profile-badge-img');
        top.appendChild(badgeImg);
    }
    const info = el('div', {class: 'profile-meta'});
    const titleRow = el('div', {class: 'profile-title-row'});
    titleRow.appendChild(el('strong', {}, t('main.profile.level', {level: p.level})));
    if (p.username) {
        titleRow.appendChild(el('span', {class: 'profile-username'}, p.username));
    }
    if (p.streak != null) {
        titleRow.appendChild(el('span', {class: 'profile-streak'}, '🔥 ' + t('main.profile.streak', {days: p.streak})));
    }
    info.appendChild(titleRow);

    const progXp = Number(p.progress_xp || 0);
    const toNext = Number(p.xp_to_next_level || 0);
    const levelTotal = progXp + toNext;
    const pct = levelTotal > 0 ? ((progXp / levelTotal) * 100) : 0;

    info.appendChild(el('div', {class: 'profile-xp-text'}, t('main.profile.xp', {
        current: progXp.toLocaleString(),
        total: levelTotal.toLocaleString(),
        pct: pct.toFixed(1),
    })));
    top.appendChild(info);
    box.appendChild(top);

    const bar = el('div', {class: 'xp-bar'});
    bar.appendChild(el('div', {class: 'xp-fill', style: `width:${Math.min(100, pct)}%`}));
    box.appendChild(bar);

    if (p.total_xp != null) {
        box.appendChild(el('div', {class: 'profile-total-xp'}, t('main.profile.total_xp', {total: Number(p.total_xp).toLocaleString()})));
    }

    const challenges = Array.isArray(p.challenges) ? p.challenges : [];
    if (challenges.length) {
        const chWrap = el('div', {class: 'daily-challenges-list'});
        challenges.forEach(ch => {
            const row = el('div', {class: 'daily-ch-row'});
            const left = el('div', {class: 'daily-ch-left'});
            if (ch.thumbnail_url) {
                left.appendChild(makeImg(ch.thumbnail_url, ch.name, 'daily-ch-icon'));
            }
            const meta = el('div', {class: 'daily-ch-meta'});
            meta.appendChild(el('div', {class: 'daily-ch-name'}, ch.name));
            meta.appendChild(el('div', {class: 'daily-ch-sub'}, `${ch.progress || 0} / ${ch.threshold || 0} min`));
            left.appendChild(meta);
            row.appendChild(left);

            const status = String(ch.status || '').toLowerCase();
            if (status === 'claimed') {
                const label = ch.rarity ? `✓ ${ch.rarity}` : `✓ ${t('inv.claimed')}`;
                row.appendChild(el('span', {class: 'daily-ch-badge claimed'}, label));
            } else if ((ch.threshold || 0) > 0 && (ch.progress || 0) >= ch.threshold) {
                const btn = el('button', {class: 'mine-camp-btn active'}, t('inv.claim'));
                btn.onclick = async () => {
                    btn.disabled = true;
                    btn.textContent = '...';
                    const r = await fetch('/api/claim_challenge', {
                        method: 'POST',
                        headers: {'Content-Type': 'application/json'},
                        body: JSON.stringify({challenge_id: ch.id}),
                    });
                    if (r.ok) fetchProfile(true);
                    else { btn.disabled = false; btn.textContent = t('inv.claim'); }
                };
                row.appendChild(btn);
            } else {
                const pct = ch.threshold > 0 ? Math.min(100, Math.round(((ch.progress || 0) / ch.threshold) * 100)) : 0;
                row.appendChild(el('span', {class: 'daily-ch-badge'}, `${pct}%`));
            }
            chWrap.appendChild(row);
        });
        box.appendChild(chWrap);
    }
}

async function fetchSettings() {
    try {
        const r = await fetch('/api/settings'); if (!r.ok) return;
        const d = await r.json();
        state.lang = d.language || 'en';
        state.dark_mode = d.dark_mode !== false;
        state.proxy = d.proxy || '';
        state.target_games_raw = d.target_games || '';
        state.target_campaign_id = d.target_campaign_id || '';
        state.mining_strategy = d.mining_strategy || 'smart_priority';
        state.auto_claim = d.auto_claim !== false;
        // Apply dark mode
        document.body.classList.toggle('dark-mode', state.dark_mode);
        document.getElementById('dark-mode').checked = state.dark_mode;
        // Apply language selector
        document.getElementById('language').value = state.lang;
        // Apply proxy input
        const proxyInput = document.getElementById('proxy-input');
        if (proxyInput) proxyInput.value = state.proxy;
        const tgInput = document.getElementById('target-games-input');
        if (tgInput) tgInput.value = state.target_games_raw;
        // Apply mining strategy
        const strategyRadio = document.querySelector(`input[name="mining_strategy"][value="${state.mining_strategy}"]`);
        if (strategyRadio) strategyRadio.checked = true;
        // Apply auto-claim
        const autoClaimCheckbox = document.getElementById('auto-claim');
        if (autoClaimCheckbox) autoClaimCheckbox.checked = state.auto_claim;
        applyI18n();
    } catch (e) { console.warn('fetchSettings:', e); }
}

async function saveSettings(partial) {
    try {
        const r = await fetch('/api/settings', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(partial)
        });
        if (r.ok) {
            const d = await r.json();
            // Update local state
            Object.assign(state, {
                lang: d.settings.language || state.lang,
                dark_mode: d.settings.dark_mode !== false,
                proxy: d.settings.proxy || '',
                mining_strategy: d.settings.mining_strategy || 'smart_priority',
                auto_claim: d.settings.auto_claim !== false,
            });
        }
        return r.ok;
    } catch (e) { return false; }
}

// ==================== Render: Channels ====================
function renderChannels(priorities) {
    const container = document.getElementById('channels-list');
    const activeStreamer = state.farmer?.current_streamer || '';
    const activeCampaign = state.farmer?.campaign || '';
    const key = `${state.lang}|${activeStreamer}|${activeCampaign}|${(priorities || []).join(',')}`;
    if (key === state.lastChannelsKey) return;
    state.lastChannelsKey = key;

    container.innerHTML = '';

    if (activeStreamer) {
        const liveDiv = el('div', {class:'channel-item watching online'});
        const row = el('div', {class:'channel-live-row'});
        row.appendChild(el('span', {class:'channel-name'}, '● ' + activeStreamer));
        row.appendChild(el('span', {class:'channel-live-badge'}, t('main.channels.watching')));
        liveDiv.appendChild(row);
        if (activeCampaign) {
            liveDiv.appendChild(el('div', {class:'channel-campaign-sub'}, activeCampaign));
        }
        container.appendChild(liveDiv);
    }

    if (!priorities.length && !activeStreamer) {
        container.appendChild(el('p', {class:'empty-message'}, t('main.channels.no_channels')));
        return;
    }
    priorities.forEach(name => {
        if (name === activeStreamer) return;
        const div = el('div', {class:'channel-item'});
        div.appendChild(el('div', {class:'channel-name'}, name));
        container.appendChild(div);
    });
}

// ==================== Render: Logs ====================
const logTranslations = [
    ['Auto-starting farmer (cookies detected)...', '检测到 Cookies，自动启动挖掘器...'],
    ['No cookies found. Farmer idle. Use web UI to configure.', '未找到 Cookies。挖掘器空闲。请通过 Web UI 配置。'],
    ['No cookies found. Waiting...', '未找到 Cookies，等待中...'],
    ['Farmer started for category: Auto (Smart Priority)', '挖掘器启动，模式: 智能优先级'],
    ['No active campaigns or auth error.', '无活跃活动或认证失败。'],
    ['No suitable streamers found. Retrying in 60s...', '未找到合适的主播，60秒后重试...'],
    ['Farmer stopped.', '挖掘器已停止。'],
    ['Stop requested.', '已请求停止。'],
    ['Failed to get connection token.', '获取连接 Token 失败。'],
];

function translateLog(line) {
    if (state.lang !== 'zh') return line;
    for (const [en, zh] of logTranslations) {
        if (line.includes(en)) return line.replace(en, zh);
    }
    let m = line.match(/Smart priority: (\d+) Team drops, (\d+) General drops/);
    if (m) return line.replace(m[0], `智能优先级: ${m[1]} 个 Team 掉宝, ${m[2]} 个通用掉宝`);
    m = line.match(/Found Team streamer: (\S+) \(live\) → (.+)/);
    if (m) return line.replace(m[0], `找到 Team 主播: ${m[1]} (直播中) → ${m[2]}`);
    m = line.match(/No Team streamers live, falling back to random (.+) streamer/);
    if (m) return line.replace(m[0], `无 Team 主播在线，回退到随机 ${m[1]} 主播`);
    m = line.match(/Farming: (\S+) \[(.+)\]/);
    if (m) return line.replace(m[0], `挖矿中: ${m[1]} [${m[2]}]`);
    m = line.match(/Found livestream_id: (\d+)/);
    if (m) return line.replace(m[0], `找到 livestream_id: ${m[1]}`);
    m = line.match(/Warning: Could not get livestream_id, using channel_id as fallback/);
    if (m) return '警告: 无法获取 livestream_id，使用 channel_id 作为备用';
    return line;
}

function renderLogs(logs) {
    const c = document.getElementById('console-output');
    const key = logs.join('\n');
    if (key !== state.lastLogKey) {
        c.innerHTML = '';
        logs.forEach(line => {
            const d = document.createElement('div');
            d.textContent = translateLog(line);
            c.appendChild(d);
        });
        c.scrollTop = c.scrollHeight;
        state.lastLogKey = key;
    }
}

// ==================== Render: Progress ====================
function renderProgress() {
    // 1. Locked campaign > 2. Currently farmed campaign > 3. First matching active campaign
    const currentCampaign = state.farmer?.campaign;
    let active = null;
    if (state.target_campaign_id) {
        const locked = state.campaigns[state.target_campaign_id];
        if (locked && locked.status === 'active') active = locked;
    }
    if (!active && currentCampaign) {
        active = Object.values(state.campaigns).find(c => c.name === currentCampaign && c.status === 'active');
    }
    if (!active) {
        const targets = state.target_games || [];
        active = Object.values(state.campaigns).find(c =>
            c.status === 'active' &&
            (!targets.length || targets.some(tg => (c.category?.name || '').toLowerCase().includes(tg)))
        ) || Object.values(state.campaigns).find(c => c.status === 'active');
    }
    const noDrop = document.getElementById('no-drop-message');
    const dropInfo = document.getElementById('drop-info');
    if (!active) {
        noDrop.style.display = 'block';
        dropInfo.style.display = 'none';
        renderHomeCampaigns(null);
        return;
    }

    noDrop.style.display = 'none'; dropInfo.style.display = 'block';
    document.getElementById('drop-name').textContent = active.name;
    document.getElementById('drop-game').textContent = active.category?.name || '';

    const catThumb = document.getElementById('drop-cat-thumb');
    if (catThumb) {
        if (active.category?.image_url) {
            catThumb.src = imgUrl(active.category.image_url);
            catThumb.style.display = 'block';
            catThumb.onerror = () => { catThumb.style.display = 'none'; };
        } else {
            catThumb.style.display = 'none';
        }
    }

    // Check if all rewards are complete using campaign-level progress_units
    const rewards = active.rewards || [];
    const campaignUnits = active.progress_units || 0;
    const allDone = rewards.length > 0 && rewards.every(r => r.claimed || (r.required_units > 0 && campaignUnits >= r.required_units));
    const nextRow = document.getElementById('next-reward-row');

    if (allDone) {
        noDrop.style.display = 'block';
        dropInfo.style.display = 'none';
    } else {
        const nextReward = rewards.find(r => !r.claimed && r.required_units > 0 && campaignUnits < r.required_units);
        if (nextReward) {
            const pct = Math.min(100, Math.round((campaignUnits / nextReward.required_units) * 100));
            document.getElementById('progress-fill').style.width = pct + '%';
            document.getElementById('progress-fill').textContent = pct + '%';
            document.getElementById('progress-text').textContent = t('main.progress.minutes', {current: campaignUnits, required: nextReward.required_units});
            if (nextRow) {
                nextRow.innerHTML = '';
                nextRow.style.display = 'flex';
                if (nextReward.image_url) {
                    nextRow.appendChild(makeImg(nextReward.image_url, nextReward.name, 'reward-badge-thumb'));
                }
                nextRow.appendChild(el('span', {}, t('main.progress.next_reward', {name: nextReward.name || 'Reward'})));
            }
        } else if (rewards.length > 0) {
            noDrop.style.display = 'block';
            dropInfo.style.display = 'none';
        }
    }
    renderHomeCampaigns(active?.id);
}

function renderHomeCampaigns(activeId) {
    const list = document.getElementById('home-campaigns-list');
    if (!list) return;
    list.innerHTML = '';
    const queue = state.campaign_queue || [];
    const targets = state.target_games || [];

    const queuedCamps = queue
        .map(cid => state.campaigns[cid])
        .filter(c => c && c.status === 'active');

    const fallbackCamps = Object.values(state.campaigns).filter(c => {
        if (c.status !== 'active' || queue.includes(c.id)) return false;
        if (c.id === activeId) return true;
        if (!targets.length) return true;
        const catName = (c.category?.name || '').toLowerCase();
        return targets.some(tg => catName.includes(tg));
    });

    const allToShow = [...queuedCamps, ...fallbackCamps];
    if (!allToShow.length) return;

    const titleText = queuedCamps.length
        ? `${t('main.progress.active_campaigns')} (${t('main.progress.queued', {count: queuedCamps.length})})`
        : t('main.progress.active_campaigns');
    list.appendChild(el('div', {class: 'home-campaigns-title'}, titleText));

    allToShow.forEach(c => {
        const qIdx = queue.indexOf(c.id);
        const item = el('div', {class: 'home-camp-item' + (c.id === activeId ? ' is-current' : '')});
        const topRow = el('div', {class: 'home-camp-top'});
        const left = el('div', {class: 'home-camp-left'});
        if (c.category?.image_url) {
            left.appendChild(makeImg(c.category.image_url, c.name, 'home-camp-cat-img'));
        }
        const meta = el('div', {class: 'home-camp-meta'});
        const titleLine = qIdx >= 0 ? `#${qIdx + 1} ${c.name}` : c.name;
        meta.appendChild(el('div', {class: 'home-camp-name'}, titleLine));
        const units = c.progress_units || 0;
        const maxReq = Math.max(0, ...(c.rewards || []).map(r => r.required_units || 0));
        meta.appendChild(el('div', {class: 'home-camp-sub'}, `${c.category?.name || ''} • ${units} / ${maxReq} min`));
        left.appendChild(meta);
        topRow.appendChild(left);

        if (qIdx >= 0) {
            const ctrls = el('div', {class: 'queue-ctrls'});
            ctrls.appendChild(makeIconBtn('up', 'q-btn', t('main.progress.move_up'), () => queueAction('move', c.id, 'up'), qIdx === 0));
            ctrls.appendChild(makeIconBtn('down', 'q-btn', t('main.progress.move_down'), () => queueAction('move', c.id, 'down'), qIdx >= queuedCamps.length - 1));
            ctrls.appendChild(makeIconBtn('close', 'q-btn q-remove', t('main.progress.remove_queue'), () => queueAction('remove', c.id)));
            topRow.appendChild(ctrls);
        }
        item.appendChild(topRow);

        const badges = el('div', {class: 'home-camp-badges'});
        (c.rewards || []).forEach(r => {
            const done = r.claimed || (r.required_units > 0 && units >= r.required_units);
            const wrap = el('div', {class: 'home-badge-chip' + (done ? ' done' : ''), title: `${r.name} (${r.required_units} min)`});
            if (r.image_url) {
                wrap.appendChild(makeImg(r.image_url, r.name, 'home-badge-icon'));
            }
            wrap.appendChild(el('span', {}, r.name));
            badges.appendChild(wrap);
        });
        item.appendChild(badges);
        list.appendChild(item);
    });
}

// ==================== Render: Inventory ====================
let selectedGames = [];

function getFilters() {
    return {
        active: document.getElementById('filter-active')?.checked,
        upcoming: document.getElementById('filter-upcoming')?.checked,
        expired: document.getElementById('filter-expired')?.checked,
        finished: document.getElementById('filter-finished')?.checked,
        games: [...selectedGames],
    };
}

function matchFilter(c, f) {
    const finished = c.total_drops > 0 && c.claimed_drops === c.total_drops;
    const anyOn = f.active || f.upcoming || f.expired || f.finished || f.games.length;
    if (!anyOn) return true;
    let statusOk = false;
    if (f.active && c.status === 'active') statusOk = true;
    if (f.upcoming && c.status === 'upcoming') statusOk = true;
    if (f.expired && c.status === 'expired') statusOk = true;
    if (f.finished && finished) statusOk = true;
    const hasStatus = f.active || f.upcoming || f.expired || f.finished;
    if (hasStatus && !statusOk) return false;
    if (f.games.length && !f.games.includes(c.category?.name || '')) return false;
    return true;
}

function renderInventory() {
    const container = document.getElementById('inventory-grid');
    container.innerHTML = '';
    const all = Object.values(state.campaigns);
    const filtered = all.filter(c => matchFilter(c, getFilters()));
    if (!all.length) { container.appendChild(el('p', {class:'empty-message'}, t('inv.empty'))); return; }
    if (!filtered.length) { container.appendChild(el('p', {class:'empty-message'}, t('inv.no_match'))); return; }

    filtered.forEach(camp => {
        const card = el('div', {class:'campaign-card'});

        // Header
        const header = el('div', {class:'campaign-header'});
        const gameDiv = el('div', {class:'campaign-game'});
        gameDiv.appendChild(el('span', {class:'campaign-game-name'}, camp.category?.name || ''));
        const priorityLabel = camp.priority === 'specific' ? t('inv.priority.team') : t('inv.priority.general');
        gameDiv.appendChild(el('span', {class:'campaign-badge priority'}, priorityLabel));
        gameDiv.appendChild(el('span', {class:'campaign-badge ' + (camp.status || '')}, t('inv.status.' + camp.status, {}, camp.status)));
        header.appendChild(gameDiv);
        const nameRow = el('div', {class:'campaign-name-row'});
        nameRow.appendChild(el('div', {class:'campaign-name-link'}, camp.name));
        if (camp.status === 'active') {
            const queue = state.campaign_queue || [];
            const qIdx = queue.indexOf(camp.id);
            const isHead = qIdx === 0;
            const btns = el('div', {class: 'camp-action-btns'});

            const mineBtn = el('button', {class: 'mine-camp-btn' + (isHead ? ' active' : '')}, isHead ? t('inv.mining') : t('inv.mine'));
            mineBtn.onclick = (e) => {
                e.stopPropagation();
                if (isHead) queueAction('remove', camp.id);
                else selectCampaignToMine(camp.id);
            };
            btns.appendChild(mineBtn);

            if (!isHead) {
                const inQ = qIdx > 0;
                const qBtn = el('button', {class: 'mine-camp-btn' + (inQ ? ' queued' : '')}, inQ ? `#${qIdx + 1} ×` : t('inv.queue_add'));
                qBtn.onclick = (e) => {
                    e.stopPropagation();
                    queueAction(inQ ? 'remove' : 'add', camp.id);
                };
                btns.appendChild(qBtn);
            }
            nameRow.appendChild(btns);
        }
        header.appendChild(nameRow);
        if (camp.organization?.name) {
            header.appendChild(el('div', {class:'campaign-org'}, camp.organization.name));
        }
        card.appendChild(header);

        // Channels
        if (camp.channels && camp.channels.length) {
            card.appendChild(el('div', {class:'campaign-channels'}, '📺 ' + camp.channels.join(', ')));
        }

        // Status line
        const st = el('div', {class:'campaign-status'});
        const totalRewards = camp.total_drops || camp.rewards?.length || 0;
        const claimedCount = camp.claimed_drops || 0;
        const unclaimedCount = totalRewards - claimedCount;
        if (camp.status === 'upcoming') {
            st.appendChild(el('span', {}, t('inv.upcoming_info', {count: totalRewards})));
        } else if (camp.status === 'expired') {
            if (unclaimedCount === 0 && totalRewards > 0) {
                st.appendChild(el('span', {}, t('inv.expired_all_claimed', {total: totalRewards})));
            } else {
                // 过期且有未领取奖励，显示"X / Y 未领取 · 未完成"
                st.appendChild(el('span', {}, t('inv.unclaimed_not_completed', {claimed: claimedCount, total: totalRewards})));
            }
        } else {
            // 如果没有任何奖励被领取，显示"X / Y 未领取 · 未完成"
            if (claimedCount === 0 && totalRewards > 0) {
                st.appendChild(el('span', {}, t('inv.unclaimed_not_completed', {claimed: claimedCount, total: totalRewards})));
            } else {
                st.appendChild(el('span', {}, t('inv.claimed_of', {claimed: claimedCount, total: totalRewards})));
            }
        }
        card.appendChild(st);

        // Timing
        if (camp.status === 'active' && camp.ends_at)
            card.appendChild(el('div', {class:'campaign-timing'}, t('inv.ends', {time: new Date(camp.ends_at).toLocaleString()})));
        else if (camp.status === 'upcoming' && camp.starts_at)
            card.appendChild(el('div', {class:'campaign-timing'}, t('inv.starts', {time: new Date(camp.starts_at).toLocaleString()})));

        // Rewards
        const drops = el('div', {class:'campaign-drops'});
        (camp.rewards || []).forEach(r => {
            const item = el('div', {class:'drop-item' + (r.claimed ? ' claimed' : '')});
            const rh = el('div', {class:'drop-item-header'});
            rh.appendChild(el('strong', {}, r.name));
            item.appendChild(rh);

            // Use campaign-level progress_units, cap at required for each reward
            const campUnits = camp.progress_units || 0;
            const effectiveProgress = r.claimed ? r.required_units : Math.min(campUnits, r.required_units || 0);
            const pct = r.required_units ? Math.min(100, Math.round((effectiveProgress / r.required_units) * 100)) : 0;
            const bar = el('div', {class:'progress-bar'});
            bar.appendChild(el('div', {class:'progress-fill', style:`width:${pct}%`}));
            item.appendChild(bar);
            item.appendChild(el('div', {}, t('inv.progress_unit', {current: effectiveProgress, required: r.required_units||0, pct: pct})));

            if (r.claimed) {
                item.appendChild(el('div', {class:'claimed-text'}, '✓ ' + t('inv.claimed')));
            } else if (pct >= 100) {
                const btn = el('button', {class:'claim-btn'}, t('inv.claim'));
                btn.onclick = async (e) => {
                    e.stopPropagation();
                    btn.disabled = true; btn.textContent = '...';
                    try {
                        const resp = await fetch('/api/claim', {method:'POST', headers:{'Content-Type':'application/json'},
                            body: JSON.stringify({campaign_id: camp.id, reward_id: r.id})});
                        if (resp.ok) { btn.textContent = '✓'; btn.classList.add('claimed'); fetchCampaigns(); }
                        else { btn.textContent = '✗'; setTimeout(() => { btn.textContent = t('inv.claim'); btn.disabled = false; }, 2000); }
                    } catch { btn.textContent = t('inv.claim'); btn.disabled = false; }
                };
                item.appendChild(btn);
            }
            drops.appendChild(item);
        });
        card.appendChild(drops);
        container.appendChild(card);
    });
    updateGameDropdown();
}

function updateGameDropdown() {
    const games = [...new Set(Object.values(state.campaigns).map(c => c.category?.name).filter(Boolean))].sort();
    const dropdown = document.getElementById('game-dropdown-list');
    if (!dropdown) return;
    dropdown.innerHTML = '';
    games.forEach(name => {
        const isSelected = selectedGames.includes(name);
        const item = el('div', {class:'dropdown-item' + (isSelected ? ' selected' : '')});
        const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = isSelected;
        const label = document.createElement('label'); label.textContent = name;
        item.appendChild(cb); item.appendChild(label);
        item.onclick = () => {
            const idx = selectedGames.indexOf(name);
            if (idx >= 0) selectedGames.splice(idx, 1); else selectedGames.push(name);
            updateGameTags(); renderInventory();
        };
        dropdown.appendChild(item);
    });
}

function updateGameTags() {
    const container = document.getElementById('selected-game-tags');
    container.innerHTML = '';
    selectedGames.forEach(name => {
        const tag = el('div', {class:'game-tag'});
        tag.appendChild(el('span', {class:'game-tag-name'}, name));
        const btn = el('button', {class:'game-tag-remove'}, '×');
        btn.onclick = (e) => { e.stopPropagation(); selectedGames.splice(selectedGames.indexOf(name), 1); updateGameTags(); renderInventory(); };
        tag.appendChild(btn); container.appendChild(tag);
    });
}

// ==================== Event Listeners ====================
document.addEventListener('DOMContentLoaded', () => {
    // Language selector
    document.getElementById('language').onchange = async (e) => {
        state.lang = e.target.value;
        state.lastLogKey = '';
        state.lastFilterKey = '';
        state.lastChannelsKey = '';
        applyI18n();
        renderTargetFilter();
        renderProfile();
        renderProgress();
        renderInventory();
        fetchStatus();
        await saveSettings({language: state.lang});
    };

    // Dark mode
    document.getElementById('dark-mode').onchange = async (e) => {
        state.dark_mode = e.target.checked;
        document.body.classList.toggle('dark-mode', state.dark_mode);
        localStorage.setItem('darkMode', state.dark_mode);
        await saveSettings({dark_mode: state.dark_mode});
    };
    if (localStorage.getItem('darkMode') !== 'false') document.body.classList.add('dark-mode');
    document.getElementById('dark-mode').checked = document.body.classList.contains('dark-mode');

    // Auto-claim checkbox
    const autoClaimEl = document.getElementById('auto-claim');
    if (autoClaimEl) {
        autoClaimEl.onchange = async (e) => {
            state.auto_claim = e.target.checked;
            await saveSettings({auto_claim: state.auto_claim});
        };
    }

    // Mining strategy radios
    document.querySelectorAll('input[name="mining_strategy"]').forEach(radio => {
        radio.addEventListener('change', async (e) => {
            state.mining_strategy = e.target.value;
            await saveSettings({mining_strategy: state.mining_strategy});
        });
    });

    // Target Games input
    const tgInput = document.getElementById('target-games-input');
    const tgSaveBtn = document.getElementById('target-games-save-btn');
    if (tgSaveBtn && tgInput) {
        tgSaveBtn.addEventListener('click', async () => {
            state.target_games_raw = tgInput.value.trim();
            await saveSettings({target_games: state.target_games_raw});
            tgSaveBtn.textContent = t('set.actions.saved');
            setTimeout(() => { tgSaveBtn.textContent = t('set.actions.save'); }, 2000);
            setTimeout(() => { fetchStatus(); fetchCampaigns(true); }, 800);
        });
    }

    // Proxy input
    const proxyInput = document.getElementById('proxy-input');
    const proxySaveBtn = document.getElementById('proxy-save-btn');
    const proxyTestBtn = document.getElementById('proxy-test-btn');
    const proxyTestResult = document.getElementById('proxy-test-result');

    if (proxySaveBtn && proxyInput) {
        proxySaveBtn.addEventListener('click', async () => {
            state.proxy = proxyInput.value.trim();
            await saveSettings({proxy: state.proxy});
            proxySaveBtn.textContent = t('set.actions.saved');
            setTimeout(() => { proxySaveBtn.textContent = t('set.actions.save'); }, 2000);
        });
    }

    if (proxyTestBtn && proxyInput && proxyTestResult) {
        proxyTestBtn.addEventListener('click', async () => {
            const proxyUrl = proxyInput.value.trim();
            if (!proxyUrl) {
                proxyTestResult.textContent = t('set.actions.proxy_empty');
                proxyTestResult.style.display = 'block';
                proxyTestResult.className = 'verify-result error';
                return;
            }

            proxyTestBtn.disabled = true;
            proxyTestBtn.textContent = t('set.actions.testing');
            proxyTestResult.style.display = 'none';

            try {
                const resp = await fetch('/api/test_proxy', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({proxy: proxyUrl}),
                });
                const data = await resp.json();

                proxyTestResult.style.display = 'block';
                if (data.ok) {
                    proxyTestResult.textContent = t('set.actions.proxy_ok') + (data.ip ? ` (IP: ${data.ip})` : '');
                    proxyTestResult.className = 'verify-result success';
                } else {
                    proxyTestResult.textContent = t('set.actions.proxy_fail') + (data.error ? `: ${data.error}` : '');
                    proxyTestResult.className = 'verify-result error';
                }
            } catch (e) {
                proxyTestResult.style.display = 'block';
                proxyTestResult.textContent = t('set.actions.proxy_fail') + ': ' + e.message;
                proxyTestResult.className = 'verify-result error';
            } finally {
                proxyTestBtn.disabled = false;
                proxyTestBtn.textContent = t('set.actions.test_proxy');
            }
        });
    }

    // Refresh button
    document.getElementById('btn-refresh-campaigns')?.addEventListener('click', () => { fetchCampaigns(true); fetchProfile(true); });

    // Start/Stop
    document.getElementById('start-btn')?.addEventListener('click', () => fetch('/api/start', {method:'POST'}).then(fetchStatus));
    document.getElementById('stop-btn')?.addEventListener('click', () => fetch('/api/stop_farmer', {method:'POST'}).then(fetchStatus));
    document.getElementById('reload-btn')?.addEventListener('click', () => { fetchStatus(); fetchCampaigns(true); fetchProfile(true); });

    // Inventory filters
    ['filter-active','filter-upcoming','filter-expired','filter-finished'].forEach(id => {
        document.getElementById(id)?.addEventListener('change', renderInventory);
    });
    document.getElementById('clear-filters-btn')?.addEventListener('click', () => {
        ['filter-active','filter-upcoming','filter-expired','filter-finished'].forEach(id => { const el = document.getElementById(id); if(el) el.checked = false; });
        selectedGames = []; updateGameTags(); renderInventory();
    });

    // Game search
    const search = document.getElementById('inventory-game-search');
    if (search) {
        search.addEventListener('focus', () => { document.getElementById('game-dropdown-list').style.display = 'block'; });
        document.addEventListener('click', (e) => { if (!e.target.closest('.game-dropdown-container')) document.getElementById('game-dropdown-list').style.display = 'none'; });
    }

    // Initial fetch (status first so farmer/filter state is ready before campaigns render)
    applyI18n();
    fetchSettings();
    fetchStatus().then(() => fetchCampaigns(true));
    fetchProfile();

    // Polling
    setInterval(fetchStatus, 5000);
    setInterval(fetchCampaigns, 30000);
    setInterval(fetchProfile, 60000);
});
