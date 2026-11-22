"use client";

import { useState } from "react";
import { Mail, Pencil, Plus, RefreshCw, ShieldCheck, Trash2, UserMinus, Users } from "lucide-react";
import { toast } from "sonner";
import SamityShell from "@/components/samity/SamityShell";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Checkbox from "@/components/ui/Checkbox";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import Tabs from "@/components/ui/Tabs";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { PERMISSIONS, permissionLabel } from "@/lib/samityOptions";
import { formatDate } from "@/lib/tenancyOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import {
  useCreateSamityRoleMutation,
  useDeleteSamityRoleMutation,
  useInviteSamityMemberMutation,
  useRemoveSamityMemberMutation,
  useResendSamityInviteMutation,
  useUpdateSamityMemberMutation,
  useUpdateSamityRoleMutation,
} from "@/redux/features/samity/samityApi";

const STATUS = { Active: { label: "আছেন", variant: "success" }, Invited: { label: "দাওয়াত অপেক্ষায়", variant: "warning" }, Expired: { label: "দাওয়াতের মেয়াদ শেষ", variant: "danger" } };

// পদ বাছা — এক বা একাধিক; সব পদের অনুমতি যোগ হয়
const RolePicker = ({ samity, selected, onChange }) => (
  <div data-role-picker className="grid gap-x-4 sm:grid-cols-2">
    {samity.roles.map((role) => (
      <Checkbox
        key={role._id}
        id={`pickRole-${role._id}`}
        label={role.name}
        description={role.permissions.length ? role.permissions.map(permissionLabel).join(", ") : "শুধু দেখা"}
        checked={selected.includes(role._id)}
        onChange={() => onChange(selected.includes(role._id) ? selected.filter((id) => id !== role._id) : [...selected, role._id])}
      />
    ))}
  </div>
);

const InviteModal = ({ samity, onClose }) => {
  const [email, setEmail] = useState("");
  const [roles, setRoles] = useState([]);
  const [invite, { isLoading }] = useInviteSamityMemberMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return toast.error("সঠিক email লিখুন");
    try {
      await invite({ id: samity._id, email: email.trim(), roles }).unwrap();
      toast.success("দাওয়াত পাঠানো হয়েছে");
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, "দাওয়াত পাঠানো যায়নি।"));
    }
  };

  return (
    <Modal title="কমিটিতে দাওয়াত" onClose={onClose} size="lg">
      <form data-invite-form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Input id="inviteEmail" type="email" label="Email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <div className="flex flex-col gap-1.5">
          <p className="text-sm font-medium">পদ (এক বা একাধিক)</p>
          <RolePicker samity={samity} selected={roles} onChange={setRoles} />
          <p className="text-xs text-muted">কোনো পদ না বাছলে &quot;কমিটির সদস্য&quot; (শুধু দেখা)।</p>
        </div>
        <p className="text-xs text-muted">এই email এ HouseOne account থাকলে notification যাবে, না থাকলে email। ৭ দিনের মধ্যে গ্রহণ করতে হবে।</p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading}>
            দাওয়াত পাঠান
          </Button>
        </div>
      </form>
    </Modal>
  );
};

const MemberRolesModal = ({ samity, member, onClose }) => {
  const [roles, setRoles] = useState(member.roles);
  const [update, { isLoading }] = useUpdateSamityMemberMutation();
  const handleSave = async () => {
    try {
      await update({ id: samity._id, memberId: member._id, roles }).unwrap();
      toast.success("পদ বদলেছে");
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, "বদলানো যায়নি।"));
    }
  };
  return (
    <Modal title={`${member.name} এর পদ`} onClose={onClose} size="lg">
      <div className="flex flex-col gap-4">
        <RolePicker samity={samity} selected={roles} onChange={setRoles} />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button isLoading={isLoading} onClick={handleSave}>
            Save
          </Button>
        </div>
      </div>
    </Modal>
  );
};

const Members = ({ samity, can }) => {
  const [isInviting, setIsInviting] = useState(false);
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [remove, { isLoading: isRemoving }] = useRemoveSamityMemberMutation();
  const [resend] = useResendSamityInviteMutation();
  const manage = can("committee");

  const handleRemove = async () => {
    try {
      await remove({ id: samity._id, memberId: removing._id }).unwrap();
      toast.success(removing.status === "Active" ? "কমিটি থেকে বাদ দেওয়া হয়েছে" : "দাওয়াত বাতিল হয়েছে");
      setRemoving(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "হয়নি।"));
      setRemoving(null);
    }
  };

  const handleResend = async (member) => {
    try {
      await resend({ id: samity._id, memberId: member._id }).unwrap();
      toast.success("আবার পাঠানো হয়েছে");
    } catch (err) {
      toast.error(getErrorMessage(err, "পাঠানো যায়নি।"));
    }
  };

  return (
    <Card flush className="overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <h2 className="text-base font-bold">কমিটির সদস্য ({toBanglaNumber(samity.members.filter(({ status }) => status === "Active").length)})</h2>
        {manage && (
          <Button size="sm" onClick={() => setIsInviting(true)}>
            <Mail className="h-4 w-4" aria-hidden="true" />
            দাওয়াত দিন
          </Button>
        )}
      </div>
      <ul data-committee-members className="divide-y divide-border">
        {samity.members.map((member) => {
          const status = STATUS[member.status];
          const isMe = member._id === samity.me.memberId;
          return (
            <li key={member._id} data-committee-member={member.email} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="min-w-0">
                <span className="block text-sm font-semibold wrap-break-word">
                  {member.name}
                  {isMe && <span className="font-normal text-muted"> (আপনি)</span>}
                </span>
                <span className="block text-xs text-muted">{member.roleNames.join(", ")}</span>
                <span className="block text-xs text-muted">
                  {member.email}
                  {member.joinedAt ? ` · যোগ দিয়েছেন ${formatDate(member.joinedAt)}` : ""}
                </span>
              </span>
              <span className="flex shrink-0 flex-wrap items-center gap-2">
                <Badge variant={status.variant}>{status.label}</Badge>
                {manage && member.status !== "Active" && (
                  <button type="button" aria-label={`Resend to ${member.email}`} onClick={() => handleResend(member)} className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-primary-soft hover:text-primary">
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                {manage && (
                  <button type="button" aria-label={`Roles of ${member.name}`} onClick={() => setEditing(member)} className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-primary-soft hover:text-primary">
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                {manage && (
                  <button type="button" aria-label={`Remove ${member.name}`} onClick={() => setRemoving(member)} className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-danger-soft hover:text-danger">
                    <UserMinus className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      {isInviting && <InviteModal samity={samity} onClose={() => setIsInviting(false)} />}
      {editing && <MemberRolesModal samity={samity} member={editing} onClose={() => setEditing(null)} />}
      {removing && (
        <ConfirmDialog
          title={removing.status === "Active" ? `${removing.name} কে বাদ দেবেন?` : "দাওয়াত বাতিল করবেন?"}
          message={removing.status === "Active" ? "তিনি আর সমিতি দেখতে পারবেন না। তাঁর নেওয়া রসিদ আর লেখা খরচ নামসহ থেকে যাবে।" : `${removing.email} এর দাওয়াত বন্ধ হবে।`}
          confirmLabel={removing.status === "Active" ? "বাদ দিন" : "বাতিল করুন"}
          isLoading={isRemoving}
          onConfirm={handleRemove}
          onClose={() => setRemoving(null)}
        />
      )}
    </Card>
  );
};

const RoleModal = ({ samity, role, onClose }) => {
  const [name, setName] = useState(role?.name ?? "");
  const [permissions, setPermissions] = useState(role?.permissions ?? []);
  const [createRole, { isLoading: isCreating }] = useCreateSamityRoleMutation();
  const [updateRole, { isLoading: isUpdating }] = useUpdateSamityRoleMutation();
  const toggle = (key) => setPermissions((prev) => (prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]));

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("পদের নাম লিখুন");
    try {
      if (role) await updateRole({ id: samity._id, roleId: role._id, name: name.trim(), permissions }).unwrap();
      else await createRole({ id: samity._id, name: name.trim(), permissions }).unwrap();
      toast.success(role ? "পদ বদলেছে" : "পদ বানানো হয়েছে");
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, "সেভ হয়নি।"));
    }
  };

  return (
    <Modal title={role ? `${role.name} পদ` : "নতুন পদ"} onClose={onClose} size="lg">
      <form data-role-form onSubmit={handleSave} noValidate className="flex flex-col gap-4">
        <Input id="roleName" label="পদের নাম" placeholder="যেমন: যুগ্ম সম্পাদক" value={name} onChange={(e) => setName(e.target.value)} />
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium">অনুমতি</p>
          <p className="text-xs text-muted">দেখা সবার থাকে। যেগুলোতে টিক দেবেন, এই পদের সবাই সেগুলো করতে পারবেন।</p>
          <div className="grid gap-x-4 sm:grid-cols-2">
            {PERMISSIONS.map(({ key, label, hint }) => (
              <Checkbox key={key} id={`perm-${key}`} label={label} description={hint} checked={permissions.includes(key)} onChange={() => toggle(key)} />
            ))}
          </div>
        </div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isCreating || isUpdating}>
            Save
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// ব্যবহৃত পদ মোছা — যাঁদের এটাই একমাত্র পদ, তাঁদের কোন পদে নেবেন
const DeleteRoleModal = ({ samity, role, onClose }) => {
  const others = samity.roles.filter(({ _id }) => _id !== role._id);
  const [moveTo, setMoveTo] = useState(others.find(({ name }) => name === "কমিটির সদস্য")?._id ?? others[0]?._id ?? "");
  const [deleteRole, { isLoading }] = useDeleteSamityRoleMutation();
  const holders = samity.members.filter(({ roles }) => roles.includes(role._id));
  const onlyRole = holders.filter(({ roles }) => roles.length === 1);

  const handleDelete = async () => {
    try {
      await deleteRole({ id: samity._id, roleId: role._id, moveTo: onlyRole.length ? moveTo : undefined }).unwrap();
      toast.success("পদ মুছে গেছে");
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, "মোছা যায়নি।"));
    }
  };

  return (
    <Modal title={`${role.name} পদ মুছবেন?`} onClose={onClose}>
      <div data-delete-role className="flex flex-col gap-4">
        {onlyRole.length > 0 ? (
          <>
            <p className="text-sm">{onlyRole.map(({ name }) => name).join(", ")} এর এটাই একমাত্র পদ। তাঁদের কোন পদে নেবেন?</p>
            <Select id="moveToRole" label="নতুন পদ" options={others.map(({ _id, name }) => ({ value: _id, label: name }))} value={moveTo} onChange={(e) => setMoveTo(e.target.value)} />
          </>
        ) : (
          <p className="text-sm text-muted">{holders.length ? "যাঁদের এই পদ আছে, তাঁদের অন্য পদ থেকে যাবে।" : "এই পদে কেউ নেই।"}</p>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" isLoading={isLoading} onClick={handleDelete}>
            মুছুন
          </Button>
        </div>
      </div>
    </Modal>
  );
};

const Roles = ({ samity, can }) => {
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const manage = can("committee");
  return (
    <div className="flex flex-col gap-3">
      {manage && (
        <Button size="sm" className="w-fit" onClick={() => setEditing("new")}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          নতুন পদ
        </Button>
      )}
      <div data-committee-roles className="grid gap-3 md:grid-cols-2">
        {samity.roles.map((role) => (
          <Card key={role._id} data-committee-role={role.name} className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-base font-bold">
                <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                {role.name}
              </p>
              <span className="flex items-center gap-1">
                <span className="text-xs text-muted">{toBanglaNumber(samity.roleCounts[role._id] ?? 0)} জন</span>
                {manage && (
                  <>
                    <button type="button" aria-label={`Edit ${role.name}`} onClick={() => setEditing(role)} className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-primary-soft hover:text-primary">
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button type="button" aria-label={`Delete ${role.name}`} onClick={() => setDeleting(role)} className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-danger-soft hover:text-danger">
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </>
                )}
              </span>
            </div>
            <div className="flex flex-wrap gap-1">
              {role.permissions.length === 0 ? <Badge>শুধু দেখা</Badge> : role.permissions.map((key) => <Badge key={key} variant="info">{permissionLabel(key)}</Badge>)}
            </div>
          </Card>
        ))}
      </div>
      {editing && <RoleModal samity={samity} role={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
      {deleting && <DeleteRoleModal samity={samity} role={deleting} onClose={() => setDeleting(null)} />}
    </div>
  );
};

const Committee = ({ samity, can }) => {
  const [tab, setTab] = useState("members");
  return (
    <div className="flex flex-col gap-4">
      <Tabs
        label="Committee sections"
        active={tab}
        onChange={setTab}
        tabs={[
          { value: "members", label: "সদস্য", count: samity.members.length },
          { value: "roles", label: "পদ ও অনুমতি", count: samity.roles.length },
        ]}
      />
      {tab === "members" ? <Members samity={samity} can={can} /> : <Roles samity={samity} can={can} />}
      {!can("committee") && (
        <p className="flex items-center gap-2 text-xs text-muted">
          <Users className="h-4 w-4" aria-hidden="true" />
          কমিটি বদলাতে &quot;কমিটি পরিচালনা&quot; অনুমতি লাগে।
        </p>
      )}
    </div>
  );
};

const SamityCommitteePage = () => <SamityShell title="কমিটি">{(samity, can) => <Committee samity={samity} can={can} />}</SamityShell>;

export default SamityCommitteePage;
