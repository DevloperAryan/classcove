import { createCn } from "cn/config";

export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "display-lg",
            "headline-lg",
            "title-lg",
            "title-md",
            "body-lg",
            "body-md",
            "label-lg",
            "label-sm",
          ],
        },
      ],
    },
  },
});
