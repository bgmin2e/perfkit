// packages/sdk/src/index.ts
import { onCLS, onLCP, onFID } from 'web-vitals';

type PerfKitConfig = {
  serviceId: string;
  endpoint: string;
};

export function initPerfKit(config: PerfKitConfig) {
  const send = async (payload: any) => {
    try {
      await fetch(config.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...payload,
          timestamp: Date.now(),
        }),
        keepalive: true, // 페이지 언로드 후에도 요청 완료 보장
      });
    } catch (error) {
      console.error('PerfKit: Failed to send metric', error);
    }
  };

  const base = {
    serviceId: config.serviceId,
    type: 'web-vital' as const,
  };

  onLCP((metric) => {
    send({
      ...base,
      name: metric.name,
      value: metric.value,
    });
  });

  onCLS((metric) => {
    send({
      ...base,
      name: metric.name,
      value: metric.value,
    });
  });

  onFID((metric) => {
    send({
      ...base,
      name: metric.name,
      value: metric.value,
    });
  });

  // 추후: error logging, custom event, Performance API 등 확장
}