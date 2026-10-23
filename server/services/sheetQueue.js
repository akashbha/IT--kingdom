/**
 * IT Kingdom Bengaluru — Google Sheets In-Memory Retry Queue
 * Handles transient network dropouts and quota limits with exponential backoff.
 */

class SheetQueue {
  constructor() {
    this.queue = [];
    this.maxAttempts = 3;
    this.isProcessing = false;
  }

  /**
   * Enqueue a failed sheet upsert/append operation for retry
   */
  enqueue(operation) {
    const item = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      tab: operation.tab,
      key: operation.key,
      obj: operation.obj,
      isAppend: !!operation.isAppend,
      attempt: operation.attempt || 1,
      lastError: operation.lastError || 'Initial failure',
      nextRetryAt: Date.now() + Math.pow(2, (operation.attempt || 1)) * 1000,
      createdAt: new Date().toISOString(),
    };

    this.queue.push(item);
    console.warn(`[SheetQueue] Enqueued retry for [${item.tab} / ${item.key}] (Attempt ${item.attempt}/${this.maxAttempts}). Queue depth: ${this.queue.length}`);
    return item;
  }

  /**
   * Drain and execute queued operations
   */
  async flush(processor) {
    if (this.isProcessing || this.queue.length === 0) return;
    this.isProcessing = true;

    const now = Date.now();
    const readyItems = this.queue.filter((i) => i.nextRetryAt <= now);

    for (const item of readyItems) {
      try {
        await processor(item);
        // On success, remove from queue
        this.queue = this.queue.filter((i) => i.id !== item.id);
        console.info(`✅ [SheetQueue] Successfully flushed queued write for [${item.tab} / ${item.key}]`);
      } catch (err) {
        item.attempt += 1;
        item.lastError = err.message;
        item.nextRetryAt = Date.now() + Math.pow(2, item.attempt) * 1500;

        if (item.attempt >= this.maxAttempts) {
          console.error(`❌ [SheetQueue] Dropping operation [${item.tab} / ${item.key}] after ${this.maxAttempts} failed attempts:`, err.message);
          this.queue = this.queue.filter((i) => i.id !== item.id);
        } else {
          console.warn(`⚠️ [SheetQueue] Retry failed for [${item.tab} / ${item.key}] (Attempt ${item.attempt}/${this.maxAttempts}):`, err.message);
        }
      }
    }

    this.isProcessing = false;
  }

  getStatus() {
    return {
      pending: this.queue.length,
      items: this.queue.map((i) => ({
        id: i.id,
        tab: i.tab,
        key: i.key,
        attempt: i.attempt,
        lastError: i.lastError,
        createdAt: i.createdAt,
      })),
    };
  }
}

export const sheetQueue = new SheetQueue();
