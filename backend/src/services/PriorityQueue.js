class PriorityQueue {
  constructor(compare) {
    this.heap = [];
    this.compare = compare;
  }

  size() {
    return this.heap.length;
  }

  isEmpty() {
    return this.heap.length === 0;
  }

  peek() {
    return this.heap[0] || null;
  }

  push(value) {
    this.heap.push(value);
    this.heapifyUp(this.heap.length - 1);
  }

  pop() {
    const n = this.heap.length;
    if (n === 0) return null;
    if (n === 1) return this.heap.pop();

    const top = this.heap[0];
    this.heap[0] = this.heap.pop();
    this.heapifyDown(0);
    return top;
  }

  heapifyUp(index) {
    const item = this.heap[index];
    while (index > 0) {
      const parent = (index - 1) >> 1;
      if (this.compare(item, this.heap[parent]) >= 0) break;
      this.heap[index] = this.heap[parent];
      index = parent;
    }
    this.heap[index] = item;
  }

  heapifyDown(index) {
    const n = this.heap.length;
    const item = this.heap[index];
    const half = n >> 1;

    while (index < half) {
      let best = (index << 1) + 1;
      const right = best + 1;

      if (right < n && this.compare(this.heap[right], this.heap[best]) < 0) {
        best = right;
      }

      if (this.compare(this.heap[best], item) >= 0) break;

      this.heap[index] = this.heap[best];
      index = best;
    }

    this.heap[index] = item;
  }
}

module.exports = PriorityQueue;
