# Security Specification for SNIPE

## Data Invariants
1. A user can only modify their own profile.
2. Friend requests can only be created by the sender and only modified by the target (status) or sender (deletion).
3. Lobbies can only be modified by their owner.
4. Join requests are strictly between friends or people in the same lobby.

## The "Dirty Dozen" Payloads (Anti-Patterns)
1. **Identity Spoofing**: Attempt to update another user's `coins` or `stats`.
2. **Shadow Field Injection**: Adding an `isAdmin: true` field to a user profile.
3. **Friend Request Hijack**: Accepting a friend request sent to someone else.
4. **Lobby Owner Takeover**: Changing the `ownerId` of an existing lobby.
5. **Coin Duplication**: Directly incrementing `coins` without a valid shop transaction (though we don't have a backend validator for "paying" yet, we can restrict client-side coin updates to specific paths if we had a cloud function, but here we'll assume basic client-side updates for the demo, restricted to owners).
6. **Stat Padding**: Updating `kills` to 999999 without playing.
7. **Bypassing Join Approval**: Joining a lobby without an `accepted` status in `joinRequests`.
8. **ID Poisoning**: Injecting massive strings as document IDs.
9. **Private Information Leak**: Reading another user's email or private friend list (if we had private fields).
10. **Lobby Spam**: Creating 10,000 lobbies from one account.
11. **Account Takeover**: Changing the `userId` field of a profile.
12. **Status Skipping**: Moving a `joinRequest` from `declined` to `accepted` by the sender.

## Test Runner (Concepts)
We will verify that:
- `request.auth.uid == userId` for all user profile writes.
- `affectedKeys().hasOnly(['status'])` for friend request acceptance.
- `isValidLobby(incoming())` checks for max players and types.
