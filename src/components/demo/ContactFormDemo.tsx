"use client";

import { Button, Input } from "@/components";

const serviceOptions = [
  { value: "robot-trader", label: "Robot Trader" },
  { value: "robot-exchange", label: "Robot eXchange" },
  { value: "robot-adlib", label: "Robot ADLIB" },
  { value: "etc", label: "기타" },
];

export function ContactFormDemo() {
  return (
    <form
      style={{
        maxWidth: "600px",
        display: "flex",
        flexDirection: "column",
        gap: "20px",
      }}
      onSubmit={(e) => e.preventDefault()}
    >
      <Input
        as="select"
        label="서비스 구분"
        placeholder="선택"
        options={serviceOptions}
      />
      <Input label="이름 (회사명)" placeholder="이름 (회사명)" />
      <Input label="이메일" placeholder="이메일" type="email" />
      <Input label="연락처" placeholder="연락처" type="tel" />
      <Input as="textarea" label="문의내용" placeholder="문의내용" />
      <Button variant="cta" type="submit">
        문의하기
      </Button>
    </form>
  );
}
