---
title: Users, Groups & Permissions
description: Create accounts, restrict a model to a group and verify effective permissions.
---

## Give a team access to a model

Sign in as an administrator and open **Settings → Admin**.

1. Under **User Management**, search for the account. If needed, choose **Create user**, complete the form and assign the least privileged suitable role.
2. Open **Group Management → Create group**, enter a name and save. Expand the member list and choose **Add member**. Confirm the account appears.
3. Open **Model Management**, edit the [model registration](/configuration/model-providers/) and set **Visibility** to **Group restricted**. Select the group and save.
4. Sign in as a member and confirm the model appears in a new chat. Use an ordinary account outside the allowed groups that does not own the model as a negative check. The owner can still see a group-restricted model, and administrators have a different catalog view.

## Review grants

Under **Permission Management**, choose the grantee type and target. For a group, use **Quick-select group**. Inspect **Current grants** before using **Add grant**. Choose the permission and grant type, then select **Grant**. Switch **Grantee type** to **User** and select the affected account to see **Effective permissions**. This section appears only for individual users.

If access persists after removing a member, check other memberships, direct grants and model visibility. Review [project access](/user-guide/projects/) separately.

## Handle account changes

Use **Unlock** for a locked account after verifying the request. Use **Disable** when access should end. Review group memberships, project grants and public links before re-enabling an account.
