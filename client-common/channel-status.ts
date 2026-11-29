const output = document.querySelector<HTMLOutputElement>('#active-channels');
const active = new Map<object, Set<string>>();

function render() {
  if (!output) return;
  const names = new Set<string>();
  for (const channels of active.values()) {
    for (const channel of channels) names.add(channel);
  }
  output.textContent = 'Channels: ' + ([...names].sort().join(', ') || 'none');
}

export function trackSubscription(sub: {
  on(event: 'state', listener: (ctx: {channel: string; newState: string}) => void): unknown;
}) {
  sub.on('state', ({channel, newState}) => {
    if (newState === 'subscribed') active.set(sub, new Set([channel]));
    else active.delete(sub);
    render();
  });
}

export function trackServerChannels(client: {
  on(event: 'subscribed' | 'subscribing' | 'unsubscribed', listener: (ctx: {channel: string}) => void): unknown;
  on(event: 'disconnected', listener: () => void): unknown;
}) {
  const channels = new Set<string>();
  client.on('subscribed', ({channel}) => {
    channels.add(channel);
    active.set(client, channels);
    render();
  });
  const remove = ({channel}: {channel: string}) => {
    channels.delete(channel);
    render();
  };
  client.on('subscribing', remove);
  client.on('unsubscribed', remove);
  client.on('disconnected', () => {
    channels.clear();
    active.delete(client);
    render();
  });
}
