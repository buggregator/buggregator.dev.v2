import type { McpToolArea } from '../shared/lib/mcp/tools.ts'

// Every MCP tool of server 2.23.0, the one list of the site. Checked against
// `tools/list` of the released binary with each setting (#12143): 55 by
// default, 41 with MCP_READ_ONLY=true, 67 with XDEBUG_PROXY_ENABLED=true, 47
// with both. `changes`: read-only mode takes the tool away.
// Not here: xdebug_eval, it needs xdebug.allow_eval as well.
export const MCP_TOOL_AREAS: McpToolArea[] = [
  {
    title: 'Errors & traces',
    icon: 'sentry',
    tools: [
      { name: 'debug_correlate' },
      { name: 'queue_jobs' },
      { name: 'sentry_event' },
      { name: 'sentry_trace_get' },
      { name: 'sentry_traces_list' },
      { name: 'service_map_get' },
      { name: 'trace_get' },
      { name: 'traces_list' },
    ],
  },
  {
    title: 'Events',
    icon: 'events',
    tools: [
      { name: 'event_delete', changes: true },
      { name: 'event_get' },
      { name: 'events_facets' },
      { name: 'events_list' },
    ],
  },
  {
    title: 'Logs & dumps',
    icon: 'logs',
    tools: [
      { name: 'logs_list' },
      { name: 'ray_list' },
      { name: 'vardump_get' },
    ],
  },
  {
    title: 'Mail & SMS',
    icon: 'smtp',
    tools: [
      { name: 'sms_list' },
      { name: 'smtp_extract' },
      { name: 'smtp_get' },
      { name: 'smtp_list' },
      { name: 'smtp_rule_create', changes: true },
      { name: 'smtp_rule_delete', changes: true },
      { name: 'smtp_rule_update', changes: true },
      { name: 'smtp_rules_list' },
      { name: 'smtp_wait' },
    ],
  },
  {
    title: 'HTTP & proxy',
    icon: 'http-dump',
    tools: [
      { name: 'http_dump_export' },
      { name: 'http_dump_replay', changes: true },
      { name: 'http_get' },
      { name: 'http_list' },
      { name: 'proxy_rule_create', changes: true },
      { name: 'proxy_rule_delete', changes: true },
      { name: 'proxy_rule_update', changes: true },
      { name: 'proxy_rules_list' },
    ],
  },
  {
    title: 'Mock server',
    icon: 'mock-server',
    tools: [
      { name: 'mock_group_delete', changes: true },
      { name: 'mock_import_openapi', changes: true },
      { name: 'mock_requests_list' },
      { name: 'mock_rule_create', changes: true },
      { name: 'mock_rule_delete', changes: true },
      { name: 'mock_rule_from_request', changes: true },
      { name: 'mock_rule_get' },
      { name: 'mock_rule_preview' },
      { name: 'mock_rule_update', changes: true },
      { name: 'mock_rules_list' },
      { name: 'mock_template_helpers' },
    ],
  },
  {
    title: 'LLM calls',
    icon: 'llm',
    tools: [
      { name: 'genai_call_get' },
      { name: 'genai_calls_list' },
      { name: 'genai_chat_get' },
      { name: 'genai_chats_list' },
      { name: 'genai_stats' },
    ],
  },
  {
    title: 'Profiler',
    icon: 'profiler',
    tools: [
      { name: 'profiler_call_graph' },
      { name: 'profiler_summary' },
      { name: 'profiler_top' },
    ],
  },
  {
    title: 'Xdebug',
    icon: 'bug',
    tools: [
      { name: 'xdebug_breakpoint_remove', changes: true, needsXdebugProxy: true },
      { name: 'xdebug_breakpoint_set', changes: true, needsXdebugProxy: true },
      { name: 'xdebug_breakpoints', needsXdebugProxy: true },
      { name: 'xdebug_continue', changes: true, needsXdebugProxy: true },
      { name: 'xdebug_location', needsXdebugProxy: true },
      { name: 'xdebug_property', needsXdebugProxy: true },
      { name: 'xdebug_sessions', needsXdebugProxy: true },
      { name: 'xdebug_stack', needsXdebugProxy: true },
      { name: 'xdebug_step', changes: true, needsXdebugProxy: true },
      { name: 'xdebug_stop', changes: true, needsXdebugProxy: true },
      { name: 'xdebug_trace_call' },
      { name: 'xdebug_trace_calls' },
      { name: 'xdebug_trace_summary' },
      { name: 'xdebug_traces' },
      { name: 'xdebug_variables', needsXdebugProxy: true },
      { name: 'xdebug_wait', changes: true, needsXdebugProxy: true },
    ],
  },
]
