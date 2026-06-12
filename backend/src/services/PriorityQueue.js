class PriorityQueue {
  constructor(compare) {
    this.heap = [];
    this.compare = compare;
  }

  size() {
    return this.heap.length;
  }

  peek() {
    return this.heap[0];
  }

  push(value) {
    this.heap.push(value);
    this.heapifyUp();
  }

  pop() {
    if (this.size() === 0) return null;

    if (this.size() === 1) {
      return this.heap.pop();
    }

    const top = this.heap[0];

    this.heap[0] = this.heap.pop();

    this.heapifyDown();

    return top;
  }

  heapifyUp() {
    let index = this.heap.length - 1;

    while (index > 0) {
      let parent = Math.floor((index - 1) / 2);

      if (
        this.compare(
          this.heap[index],
          this.heap[parent]
        ) >= 0
      )
        break;

      [
        this.heap[index],
        this.heap[parent],
      ] = [
        this.heap[parent],
        this.heap[index],
      ];

      index = parent;
    }
  }

  heapifyDown() {
    let index = 0;

    while (true) {
      let smallest = index;

      const left = 2 * index + 1;
      const right = 2 * index + 2;

      if (
        left < this.size() &&
        this.compare(
          this.heap[left],
          this.heap[smallest]
        ) < 0
      ) {
        smallest = left;
      }

      if (
        right < this.size() &&
        this.compare(
          this.heap[right],
          this.heap[smallest]
        ) < 0
      ) {
        smallest = right;
      }

      if (smallest === index) break;

      [
        this.heap[index],
        this.heap[smallest],
      ] = [
        this.heap[smallest],
        this.heap[index],
      ];

      index = smallest;
    }
  }
}

module.exports = PriorityQueue;