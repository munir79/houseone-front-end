import Card from "@/components/ui/Card";

// settings পাতার এক একটা ভাগ — বাড়িওয়ালা আর মিস্ত্রি দুজনের পাতায়
const SettingsSection = ({ title, description, children, ...props }) => (
  <Card className="flex flex-col gap-4" {...props}>
    <div>
      <h2 className="text-base font-bold">{title}</h2>
      {description && <p className="text-sm text-muted">{description}</p>}
    </div>
    {children}
  </Card>
);

export default SettingsSection;
