"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import Image from "next/image";

export default function ProfilePage() {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    role: "",
    avatar: "",
    skills: "",
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  const parseSkills = (skills) =>
    skills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  const resetForm = () => {
    setFormData({ name: "", role: "", avatar: "", skills: "" });
    setIsAdding(false);
    setEditing(null);
  };

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchSearch =
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role.toLowerCase().includes(searchTerm.toLowerCase());
      const matchSkill =
        !selectedSkill ||
        user.skills.some((s) =>
          s.toLowerCase().includes(selectedSkill.toLowerCase())
        );
      return matchSearch && matchSkill;
    });
  }, [users, searchTerm, selectedSkill]);

  const allSkills = useMemo(
    () => [...new Set(users.flatMap((u) => u.skills))],
    [users]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...formData, skills: parseSkills(formData.skills) };

    try {
      if (editing) {
        const res = await fetch(`/api/users/${editing.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const updated = await res.json();
          setUsers(users.map((u) => (u.id === editing.id ? updated : u)));
        }
      } else {
        const res = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const newUser = await res.json();
          setUsers([...users, newUser]);
        }
      }
      resetForm();
    } catch (err) {
      console.error("Error saving user:", err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    try {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      if (res.ok) {
        setUsers(users.filter((u) => u.id !== id));
      }
    } catch (err) {
      console.error("Error deleting user:", err);
    }
  };

  const startEdit = (user) => {
    setEditing(user);
    setFormData({
      name: user.name,
      role: user.role,
      avatar: user.avatar,
      skills: user.skills.join(", "),
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold">Company Directory</h1>
            <p className="text-gray-600">Manage and view user information</p>
          </div>
          <div className="flex gap-4">
            <Button onClick={() => setIsAdding(true)}>Add User</Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1">
            <Label htmlFor="search">Search Users</Label>
            <Input
              id="search"
              placeholder="Search by name or role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="sm:w-64">
            <Label htmlFor="skill-filter">Filter by Skill</Label>
            <select
              id="skill-filter"
              className="w-full px-3 py-2 border rounded-md"
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
            >
              <option value="">All Skills</option>
              {allSkills.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {(isAdding || editing) && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>{editing ? "Edit User" : "Add User"}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Name</Label>
                    <Input
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div>
                    <Label>Role</Label>
                    <Input
                      value={formData.role}
                      onChange={(e) =>
                        setFormData({ ...formData, role: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div>
                    <Label>Avatar URL</Label>
                    <Input
                      value={formData.avatar}
                      onChange={(e) =>
                        setFormData({ ...formData, avatar: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label>Skills (comma-separated)</Label>
                    <Input
                      value={formData.skills}
                      onChange={(e) =>
                        setFormData({ ...formData, skills: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button type="submit">{editing ? "Update" : "Add"}</Button>
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map((u) => (
            <Card key={u.id} className="hover:shadow-md">
              <CardHeader className="text-center">
                <div className="relative w-24 h-24 mx-auto mb-4">
                  <Image
                    src={u.avatar}
                    alt={u.name}
                    fill
                    className="rounded-full object-cover"
                  />
                </div>
                <CardTitle>{u.name}</CardTitle>
                <p className="text-gray-600">{u.role}</p>
              </CardHeader>
              <CardContent>
                <h4 className="font-semibold text-sm mb-2">Skills:</h4>
                <div className="flex flex-wrap gap-2 mb-4">
                  {u.skills.map((s, i) => (
                    <span
                      key={i}
                      className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                    >
                      {s}
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => startEdit(u)}
                    className="flex-1"
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(u.id)}
                    className="flex-1"
                  >
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredUsers.length === 0 && (
          <p className="text-center text-gray-500 py-12">
            {users.length === 0
              ? "No users found. Add some users to get started!"
              : "No users match your search."}
          </p>
        )}
      </div>
    </div>
  );
}
