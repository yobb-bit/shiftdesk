"""
ShiftDesk 2-Way Discord Ticket Bridge (discord.py)

Forwards incoming messages from Discord ticket channels into ShiftDesk's
`/api/webhooks/discord` endpoint with idempotent message IDs, and provides
a helper command to post Shift Handoff summaries into #ops-handoff.
"""

import os
import aiohttp
import discord
from discord.ext import commands
from dotenv import load_dotenv

load_dotenv()

DISCORD_BOT_TOKEN = os.getenv("DISCORD_BOT_TOKEN", "")
SHIFTDESK_API_URL = os.getenv("SHIFTDESK_API_URL", "http://localhost:3010")
DISCORD_BRIDGE_SECRET = os.getenv("DISCORD_BRIDGE_SECRET", "")
TICKET_CATEGORY_PREFIX = os.getenv("TICKET_CATEGORY_PREFIX", "ticket-")

intents = discord.Intents.default()
intents.message_content = True
intents.guilds = True
intents.members = True

bot = commands.Bot(command_prefix="!", intents=intents)


@bot.event
async def on_ready():
    print(f"[ShiftDesk Bridge] Connected as {bot.user} (watching #{TICKET_CATEGORY_PREFIX}* channels)")


@bot.event
async def on_message(message: discord.Message):
    if message.author.bot or not message.guild:
        return

    channel_name = getattr(message.channel, "name", "")
    if not channel_name.startswith(TICKET_CATEGORY_PREFIX):
        await bot.process_commands(message)
        return

    payload = {
        "external_message_id": f"discord:{message.id}",
        "channel_id": str(message.channel.id),
        "channel_name": channel_name,
        "discord_user_id": str(message.author.id),
        "discord_username": str(message.author),
        "display_name": message.author.display_name,
        "body": message.content,
        "created_at": message.created_at.isoformat(),
    }

    headers = {
        "Content-Type": "application/json",
        "x-shiftdesk-secret": DISCORD_BRIDGE_SECRET,
    }

    async with aiohttp.ClientSession() as session:
        async with session.post(
            f"{SHIFTDESK_API_URL}/api/webhooks/discord",
            json=payload,
            headers=headers,
            timeout=aiohttp.ClientTimeout(total=10),
        ) as resp:
            if resp.status >= 400:
                text = await resp.text()
                print(f"[ShiftDesk Bridge] Sync failed ({resp.status}): {text}")

    await bot.process_commands(message)


if __name__ == "__main__":
    if not DISCORD_BOT_TOKEN:
        raise SystemExit("Set DISCORD_BOT_TOKEN in .env before starting the bridge.")
    bot.run(DISCORD_BOT_TOKEN)
