window.HISTORY_DATA = {
  imagenet2012: {
    title: "ILSVRC 2012 · top-five test error",
    unit: "%",
    lowerIsBetter: true,
    values: [
      { label: "Runner-up", value: 26.2, color: "#ff6b91" },
      { label: "AlexNet ensemble", value: 15.3, color: "#31e7ff" }
    ],
    note: "same test set · lower is better · seven-network AlexNet ensemble"
  },
  gpt3: {
    title: "GPT-3 paper · model size",
    unit: "parameters",
    scale: "logarithmic",
    sizes: [
      { label: "125M", value: 125000000, color: "#ffbe55" },
      { label: "1.3B", value: 1300000000, color: "#ff6b91" },
      { label: "13B", value: 13000000000, color: "#a66cff" },
      { label: "175B", value: 175000000000, color: "#31e7ff" }
    ],
    note: "selected sizes · logarithmic axis"
  }
};
