import type { Line, Segment, Surface } from './types';

/** Every markable segment on a surface, in reading order. */
export function segments(surface: Surface): Segment[] {
  const optional = (...items: (Segment | undefined)[]) =>
    items.filter((item) => item !== undefined);
  const lines = (body: Line[] = []) => body.flat();

  switch (surface.type) {
    case 'email':
      return [
        surface.subject,
        surface.from,
        ...optional(surface.to, surface.cc, surface.sentAt, surface.banner),
        ...optional(surface.event?.when, surface.event?.where),
        ...lines(surface.body),
        ...(surface.attachments ?? []),
        ...lines(surface.quoted?.body),
      ];
    case 'chat':
      return [
        surface.contact,
        ...optional(surface.presence),
        ...surface.messages.flatMap((message) => [
          ...lines(message.body),
          ...optional(message.voiceNote?.length, message.voiceNote?.transcript),
        ]),
      ];
    case 'call':
      return [surface.caller, surface.number, ...surface.lines.map((line) => line.said)];
    case 'browser':
      return [
        surface.address,
        ...optional(surface.passwordManager),
        surface.heading,
        ...lines(surface.body),
        ...(surface.fields ?? []),
        ...optional(surface.action, surface.footnote),
      ];
    case 'phone':
      return surface.notifications.flatMap((item) => [item.title, ...item.body]);
    case 'scene':
      return surface.observations;
    case 'sheet':
      return [surface.file, ...surface.columns, ...surface.tabs];
    case 'assistant':
      return [
        surface.product,
        ...optional(surface.notice),
        ...surface.exchange.flatMap((turn) => lines(turn.body)),
      ];
    case 'notice':
      return [
        surface.operator,
        surface.heading,
        ...surface.details,
        surface.sticker,
        surface.condition,
      ];
  }
}
