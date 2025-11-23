-- Add default statuses for existing workspaces
INSERT INTO statuses (label, color, "order", workspace_id)
SELECT 
    'To Do' as label,
    '{"name": "Gray", "bg": "bg-[#E3E2E0]", "text": "text-[#32302C]", "border": "border-[#D3D1CB]"}'::jsonb as color,
    0 as "order",
    id as workspace_id
FROM workspaces
WHERE id NOT IN (SELECT DISTINCT workspace_id FROM statuses WHERE workspace_id IS NOT NULL);

INSERT INTO statuses (label, color, "order", workspace_id)
SELECT 
    'In Progress' as label,
    '{"name": "Blue", "bg": "bg-[#D3E5EF]", "text": "text-[#183347]", "border": "border-[#B6D6E8]"}'::jsonb as color,
    1 as "order",
    id as workspace_id
FROM workspaces
WHERE id NOT IN (SELECT DISTINCT workspace_id FROM statuses WHERE workspace_id IS NOT NULL);

INSERT INTO statuses (label, color, "order", workspace_id)
SELECT 
    'Done' as label,
    '{"name": "Green", "bg": "bg-[#DBEDDB]", "text": "text-[#1C3829]", "border": "border-[#BDE0BD]"}'::jsonb as color,
    2 as "order",
    id as workspace_id
FROM workspaces
WHERE id NOT IN (SELECT DISTINCT workspace_id FROM statuses WHERE workspace_id IS NOT NULL);
