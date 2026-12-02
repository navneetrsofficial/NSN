import json
from channels.generic.websocket import AsyncWebsocketConsumer

class FocusRoomConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_name = self.scope['url_route']['kwargs'].get('room_name', 'general')
        self.room_group_name = f'focus_{self.room_name}'

        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    async def receive(self, text_data):
        data = json.loads(text_data)
        action = data.get('action')
        user = data.get('user', 'Anonymous Adventurer')

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'room_message',
                'action': action,
                'user': user,
                'payload': data.get('payload', {})
            }
        )

    async def room_message(self, event):
        await self.send(text_data=json.dumps({
            'action': event['action'],
            'user': event['user'],
            'payload': event['payload']
        }))
